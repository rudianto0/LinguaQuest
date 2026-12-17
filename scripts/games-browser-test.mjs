import "dotenv/config";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { Client } from "pg";

const BASE = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const password = "ArenaTest123";
const stamp = Date.now().toString(36);
const usernameA = `arena_a_${stamp}`;
const usernameB = `arena_b_${stamp}`;
const shots = ".screenshots";
mkdirSync(shots, { recursive: true });

const consoleErrors = [];
const pageErrors = [];
const quizBank = JSON.parse(
  readFileSync(join(process.cwd(), "src", "data", "minigames", "quiz-bank-100.json"), "utf8"),
);

function watch(page, label) {
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`${label}: ${message.text()}`);
  });
  page.on("pageerror", (error) => pageErrors.push(`${label}: ${error.message}`));
}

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
  const text = await response.text();
  let data = {};
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  return { status: response.status, data, setCookies: response.headers.getSetCookie() };
}

async function register(displayName, username) {
  const result = await api("/api/auth/register", {
    method: "POST",
    body: { displayName, username, password },
  });
  if (result.status !== 200) throw new Error(`register ${username} failed: ${result.status} ${JSON.stringify(result.data)}`);
  const cookie = (result.setCookies[0] ?? "").split(";")[0];
  if (!cookie.startsWith("lq_session=")) throw new Error("session cookie missing");
  const onboarding = await api("/api/onboarding/beginner", { method: "POST", cookie });
  if (onboarding.status !== 200) throw new Error(`onboarding ${username} failed: ${onboarding.status}`);
  return { cookie, token: cookie.slice("lq_session=".length) };
}

async function cleanup() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.query("delete from users where username like 'arena_%'");
  await client.end();
}

async function main() {
  await cleanup();
  const a = await register("Arena Alpha", usernameA);
  const b = await register("Arena Bravo", usernameB);

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const contextA = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const contextB = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  await contextA.addCookies([{ name: "lq_session", value: a.token, domain: "127.0.0.1", path: "/" }]);
  await contextB.addCookies([{ name: "lq_session", value: b.token, domain: "127.0.0.1", path: "/" }]);

  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();
  watch(pageA, "A");
  watch(pageB, "B");

  await pageA.goto(`${BASE}/games`, { waitUntil: "networkidle" });
  await pageA.getByText(/Quest Arena/i).first().waitFor({ timeout: 20000 });
  await pageA.screenshot({ path: `${shots}/games-hub.png`, fullPage: false });

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  await mobileContext.addCookies([{ name: "lq_session", value: a.token, domain: "127.0.0.1", path: "/" }]);
  const mobilePage = await mobileContext.newPage();
  watch(mobilePage, "mobile");
  await mobilePage.goto(`${BASE}/games`, { waitUntil: "networkidle" });
  await mobilePage.getByText(/Quest Arena/i).first().waitFor({ timeout: 20000 });
  await mobilePage.screenshot({ path: `${shots}/games-mobile-hub.png`, fullPage: true });
  await mobileContext.close();

  await pageA.getByRole("button", { name: /Create Room/i }).click();
  await pageA.waitForURL("**/games/*", { timeout: 20000 });
  const code = pageA.url().split("/games/")[1].split("?")[0];
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) throw new Error(`unexpected room code ${code}`);
  await pageA.getByText(/Room Code/i).waitFor({ timeout: 20000 });
  await pageA.screenshot({ path: `${shots}/games-lobby-1.png`, fullPage: false });

  await pageB.goto(`${BASE}/games`, { waitUntil: "networkidle" });
  await pageB.fill("#room-code", code);
  await pageB.getByRole("button", { name: /^Gabung$/i }).click();
  await pageB.waitForURL(`**/games/${code}`, { timeout: 20000 });
  await pageB.getByRole("button", { name: /Saya sudah baca & siap/i }).waitFor({ timeout: 20000 });
  await pageB.getByText(/Jawaban terkunci setelah dipilih/i).first().waitFor({ timeout: 20000 });

  await pageA.getByText(/2\/4/).waitFor({ timeout: 20000 });
  await pageA.screenshot({ path: `${shots}/games-lobby-2.png`, fullPage: false });

  await pageA.getByText(/Jawaban terkunci setelah dipilih/i).first().waitFor({ timeout: 20000 });
  await pageA.getByText(/12 detik per soal/i).first().waitFor({ timeout: 20000 });

  await pageA.getByRole("button", { name: /Saya sudah baca & siap/i }).click();
  await pageA.getByText(/1\/2 pemain siap/i).waitFor({ timeout: 20000 });
  await pageB.getByRole("button", { name: /Saya sudah baca & siap/i }).click();
  await Promise.all([
    pageA.getByText(/Soal 1\/20/).waitFor({ timeout: 20000 }),
    pageB.getByText(/Soal 1\/20/).waitFor({ timeout: 20000 }),
  ]);

  const paragraphs = (await pageA.locator("p").allInnerTexts()).map((text) => text.trim());
  const question = quizBank.find((item) => paragraphs.includes(item.prompt));
  if (!question) throw new Error("active question not found in the quiz bank");
  const wrongOption = ["A", "B", "C", "D"].find((option) => option !== question.correctOption);

  // Double-dispatch the click synchronously: the in-flight guard must submit exactly once.
  let answerPosts = 0;
  pageB.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes(`/rooms/${code}/answer`)) {
      answerPosts += 1;
    }
  });
  await pageB.waitForFunction(
    (option) => {
      const button = [...document.querySelectorAll("button")].find((element) => {
        const first = element.firstElementChild;
        return Boolean(first) && first.tagName === "SPAN" && (first.textContent ?? "").trim() === option;
      });
      return Boolean(button) && !button.disabled;
    },
    wrongOption,
    { timeout: 20000 },
  );
  await pageB.evaluate((option) => {
    const button = [...document.querySelectorAll("button")].find((element) => {
      const first = element.firstElementChild;
      return Boolean(first) && first.tagName === "SPAN" && (first.textContent ?? "").trim() === option;
    });
    if (!button) throw new Error("answer option button not found");
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }, wrongOption);
  await pageB.getByText(/Menunggu soal berikutnya/i).waitFor({ timeout: 20000 });
  await pageB.waitForTimeout(900);
  if (answerPosts !== 1) throw new Error(`expected exactly one answer POST, got ${answerPosts}`);
  if ((await pageB.getByText(/Jawaban sudah terkunci|Gagal mengirim jawaban|Soal sudah ditutup/i).count()) > 0) {
    throw new Error("a duplicate answer surfaced an error banner");
  }

  await pageA.getByRole("button", { name: new RegExp(`^${question.correctOption}\\b`) }).first().click();
  await pageA.getByText(/Menunggu soal berikutnya/i).waitFor({ timeout: 20000 });
  if ((await pageA.getByText(/Jawaban benar:|Jawabanmu benar!/i).count()) > 0) {
    throw new Error("correct/wrong feedback must stay hidden until the game is finished");
  }
  await pageA.screenshot({ path: `${shots}/games-answered.png`, fullPage: false });

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.query(
    "update game_rooms set game_started_at = now() - interval '25 minutes', updated_at = now() where room_code = $1",
    [code],
  );
  await client.end();

  await pageA.getByText(/Hasil Akhir/i).waitFor({ timeout: 20000 });
  await pageA.getByText(/Kembali ke Hub Arena/i).waitFor({ timeout: 20000 });
  await pageA.getByRole("button", { name: /Rekap & Pembahasan/i }).click();
  await pageA.getByText(/^Jawabanmu:/i).first().waitFor({ timeout: 20000 });
  await pageA.getByText(/Kenapa\?/i).first().waitFor({ timeout: 20000 });
  await pageA.screenshot({ path: `${shots}/games-result.png`, fullPage: false });

  await browser.close();

  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    console.error("Console errors:", consoleErrors);
    console.error("Page errors:", pageErrors);
    process.exit(1);
  }

  console.log(`✓ games browser flow passed (room ${code})`);
  console.log("Screenshots: games-hub.png, games-mobile-hub.png, games-lobby-1.png, games-lobby-2.png, games-answered.png, games-result.png");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await cleanup().catch(() => {});
  });
