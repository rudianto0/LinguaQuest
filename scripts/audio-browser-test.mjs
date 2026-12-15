import "dotenv/config";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { Client } from "pg";

const BASE = "http://127.0.0.1:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const password = "AudioTest123";
const username = `audioverify_${Date.now().toString(36)}`;

async function api(path, { method = "GET", body, cookie } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      Origin: BASE,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data, setCookies: response.headers.getSetCookie() };
}

function fail(message) {
  throw new Error(`[verify-audio] ${message}`);
}
function check(condition, message) {
  if (!condition) fail(message);
  console.log(`✓ ${message}`);
}

const registered = await api("/api/auth/register", {
  method: "POST",
  body: { displayName: "Audio Verify", username, password },
});
if (registered.status !== 200) throw new Error(`register ${registered.status} ${JSON.stringify(registered.data)}`);
const cookie = (registered.setCookies[0] ?? "").split(";")[0];
await api("/api/onboarding/beginner", { method: "POST", cookie });
const token = cookie.split("=")[1];

const mini = JSON.parse(readFileSync("src/data/toefl/mini-1.json", "utf8"));
const firstItem = mini.sections.listening.items[0];
const expectedSegments = firstItem.dialogue.length + 1; // dialogue lines + narrator prompt

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.addCookies([{ name: "lq_session", value: token, domain: "127.0.0.1", path: "/" }]);
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(`pageerror: ${error.message}`));

const audioRequests = [];
page.on("response", (response) => {
  const url = response.url();
  if (url.includes("/audio/") && url.endsWith(".mp3")) {
    audioRequests.push({ url, status: response.status() });
  }
});

await page.goto(`${BASE}/toefl/test/toefl-mini-1?mode=mini`, { waitUntil: "networkidle" });
check(audioRequests.length === 0, "manifest prefetch only, no audio before play");
await page.getByRole("button", { name: /Putar audio/i }).waitFor({ timeout: 20000 });

await page.getByRole("button", { name: /Putar audio/i }).click();
await page.waitForTimeout(1500);
check(audioRequests.length >= 1, "clicking play requests a generated MP3");
check(
  audioRequests.every((entry) => entry.status === 200 || entry.status === 206),
  `audio responses are 200/206 (got ${[...new Set(audioRequests.map((entry) => entry.status))].join(",")})`,
);

// Wait until the sequence finishes (button returns from "Memutar..." to "Putar audio").
await page.getByRole("button", { name: /Putar audio/i }).waitFor({ timeout: 45000 });
await page.waitForTimeout(300);
const distinctFiles = new Set(audioRequests.map((entry) => entry.url.split("/").pop()));
check(
  distinctFiles.size === expectedSegments,
  `played all ${expectedSegments} dialogue/prompt segments (requested ${distinctFiles.size} files)`,
);
check(
  audioRequests.every((entry) => entry.status === 200 || entry.status === 206),
  "all generated audio files load successfully",
);

await page.goto(`${BASE}/profile`, { waitUntil: "networkidle" });
await page.getByText(/Suara listening & narasi/i).waitFor({ timeout: 20000 });
check((await page.getByRole("button", { name: /Tes suara/i }).count()) > 0, "profile shows the voice test button");
await page.screenshot({ path: ".screenshots/profile-voice.png", fullPage: false });

await browser.close();

if (consoleErrors.length > 0) {
  console.error("Console errors:", consoleErrors);
  process.exit(1);
}

const cleanup = new Client({ connectionString: process.env.DATABASE_URL });
await cleanup.connect();
await cleanup.query("DELETE FROM users WHERE username = $1", [username]);
await cleanup.end();
console.log("✓ audio verification passed");
