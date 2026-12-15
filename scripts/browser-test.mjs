import "dotenv/config";
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { Client } from "pg";

const BASE = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const username = `browser_${Date.now()}`;
const password = "BrowserTest123";
const shots = ".screenshots";
mkdirSync(shots, { recursive: true });

const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];

function watch(page) {
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`);
  });
  page.on("requestfailed", (request) => {
    if (!request.url().includes("favicon")) failedRequests.push(`${request.method()} ${request.url()} ${request.failure()?.errorText ?? ""}`);
  });
}

async function cleanup() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.query("delete from users where username like 'browser_%'");
  await client.end();
}

async function main() {
  await cleanup();
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();
  watch(page);

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${shots}/landing.png`, fullPage: true });

  await page.goto(`${BASE}/register`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${shots}/register.png`, fullPage: false });
  await page.fill("#displayName", "Browser Tester");
  await page.fill("#username", username);
  await page.fill("#password", password);
  await page.fill("#confirmPassword", password);
  await page.getByRole("button", { name: /^Daftar$/ }).click();
  await page.getByText("Simpan Recovery Code kamu").waitFor({ timeout: 15000 });
  await page.locator('input[type="checkbox"]').check();
  await page.getByRole("button", { name: /Saya sudah menyimpan kode ini/i }).click();
  await page.waitForURL("**/onboarding", { timeout: 15000 });
  await page.getByText(/Mau mulai dari mana/i).waitFor({ timeout: 15000 });
  await page.screenshot({ path: `${shots}/onboarding.png`, fullPage: false });
  await page.getByRole("button", { name: /Cek levelku dulu/i }).click();
  await page.waitForURL("**/placement", { timeout: 15000 });
  await page.getByText(/Find your starting level/i).waitFor({ timeout: 30000 });
  await page.screenshot({ path: `${shots}/placement.png`, fullPage: false });

  for (let index = 0; index < 20; index += 1) {
    await page.getByRole("button", { name: /^A\b/ }).first().click();
    if (index < 19) {
      await page.getByRole("button", { name: /Next question/i }).click();
    } else {
      await page.getByRole("button", { name: /See results/i }).click();
    }
    await page.waitForTimeout(180);
  }
  await page.getByRole("button", { name: /Submit answers/i }).click();
  await page.getByText(/Your starting level:/i).waitFor({ timeout: 20000 });
  await page.screenshot({ path: `${shots}/placement-result.png`, fullPage: false });
  await page.getByRole("button", { name: /Start learning at level/i }).click();
  await page.waitForURL("**/learn", { timeout: 20000 });
  await page.getByText(/Jalur belajar/i).first().waitFor({ timeout: 20000 });
  await page.screenshot({ path: `${shots}/learn.png`, fullPage: true });

  // Vocabulary bank: open a word, mark it as memorised, then answer one quiz item.
  await page.goto(`${BASE}/vocab`, { waitUntil: "networkidle" });
  await page.getByText(/1\.000 kosakata/i).first().waitFor({ timeout: 20000 });
  await page.screenshot({ path: `${shots}/vocab.png`, fullPage: true });
  await page.getByText("be", { exact: true }).first().click();
  await page.getByText(/Kata #1/i).waitFor({ timeout: 10000 });
  await page.getByRole("button", { name: /Tandai sudah hafal/i }).click();
  await page.getByText(/Tersimpan|Mantap!/i).waitFor({ timeout: 15000 });
  await page.screenshot({ path: `${shots}/vocab-word.png`, fullPage: false });
  await page.getByRole("button", { name: "Tutup" }).click();

  await page.goto(`${BASE}/vocab/practice?mode=quiz&group=1`, { waitUntil: "networkidle" });
  await page.getByText(/Soal 1 \/ 10/i).waitFor({ timeout: 20000 });
  for (let index = 0; index < 10; index += 1) {
    await page.getByRole("button", { name: /^A\s/ }).first().click();
    const next = page.getByRole("button", { name: /Soal berikutnya|Lihat hasil/i }).first();
    await next.waitFor({ timeout: 10000 });
    if (index === 0) {
      await page.screenshot({ path: `${shots}/vocab-quiz.png`, fullPage: false });
    }
    await next.click();
    await page.waitForTimeout(150);
  }
  await page.getByText(/Sesi selesai/i).waitFor({ timeout: 20000 });
  await page.getByText(/benar dari 10 · Kuis/i).waitFor({ timeout: 20000 });
  await page.screenshot({ path: `${shots}/vocab-result.png`, fullPage: false });

  await page.goto(`${BASE}/learn`, { waitUntil: "networkidle" });
  await page.getByText(/Jalur belajar/i).first().waitFor({ timeout: 20000 });

  await page.locator('a[href*="/lesson/"]').first().click();
  await page.waitForURL("**/lesson/**", { timeout: 20000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${shots}/lesson.png`, fullPage: false });

  // Exercise the lesson UI: advance through the vocab cards, answer one question,
  // and confirm that the server-checked feedback panel appears.
  for (let step = 0; step < 6; step += 1) {
    if (await page.getByRole("button", { name: /^A\b/ }).count()) break;
    const next = page.getByRole("button", { name: /lanjut/i }).first();
    if (await next.count()) {
      await next.click();
      await page.waitForTimeout(450);
    }
  }
  const firstOption = page.getByRole("button", { name: /^A\b/ }).first();
  await firstOption.click();
  await page.getByRole("button", { name: /^(periksa|selesai)$/i }).first().click();
  await page.getByText(/Benar!|Belum tepat/i).first().waitFor({ timeout: 20000 });
  await page.screenshot({ path: `${shots}/lesson-feedback.png`, fullPage: false });
  await page.locator(".safe-bottom").last().getByRole("button", { name: /lanjut/i }).click();
  await page.waitForTimeout(400);

  await page.goto(`${BASE}/toefl`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${shots}/toefl.png`, fullPage: true });
  await page.getByRole("link", { name: /Mini Diagnostic/i }).first().click();
  await page.waitForURL("**/toefl/test/**", { timeout: 20000 });
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: /^A\b/ }).first().click();
  await page.screenshot({ path: `${shots}/toefl-test.png`, fullPage: false });

  const mini = JSON.parse(readFileSync("src/data/toefl/mini-1.json", "utf8"));
  const toeflAnswers = {};
  for (const item of mini.sections.listening.items) toeflAnswers[item.id] = item.correctOption;
  for (const item of mini.sections.structure.items) toeflAnswers[item.id] = item.correctOption;
  for (const passage of mini.sections.reading.passages) {
    for (const question of passage.questions) toeflAnswers[question.id] = question.correctOption;
  }
  const toeflSubmit = await page.request.post(`${BASE}/api/toefl/submit`, {
    data: { packageId: mini.packageId, mode: "mini", answers: toeflAnswers, durationSeconds: 600 },
  });
  if (!toeflSubmit.ok()) throw new Error(`TOEFL submit failed: ${await toeflSubmit.text()}`);
  const toeflAttempt = await toeflSubmit.json();

  await page.goto(`${BASE}/toefl/review/${toeflAttempt.attemptId}`, { waitUntil: "networkidle" });
  await page.getByText(/Hasil simulasi/i).first().waitFor({ timeout: 20000 });
  await page.screenshot({ path: `${shots}/toefl-review.png`, fullPage: false });

  await page.goto(`${BASE}/toefl`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${shots}/toefl-history.png`, fullPage: true });

  await page.goto(`${BASE}/review`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${shots}/review.png`, fullPage: false });

  await page.goto(`${BASE}/profile`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${shots}/profile.png`, fullPage: true });

  const storage = await context.storageState();
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    storageState: storage,
  });
  const mobilePage = await mobile.newPage();
  watch(mobilePage);
  await mobilePage.goto(`${BASE}/learn`, { waitUntil: "networkidle" });
  await mobilePage.screenshot({ path: `${shots}/mobile-learn.png`, fullPage: false });
  await mobilePage.locator('a[href*="/lesson/"]').first().click();
  await mobilePage.waitForURL("**/lesson/**", { timeout: 20000 });
  await mobilePage.waitForTimeout(800);
  await mobilePage.screenshot({ path: `${shots}/mobile-lesson.png`, fullPage: false });
  await mobile.close();

  const adminContext = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const adminPage = await adminContext.newPage();
  watch(adminPage);
  await adminPage.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await adminPage.screenshot({ path: `${shots}/login.png`, fullPage: false });
  await adminPage.fill("#username", process.env.ADMIN_USERNAME ?? "admin");
  await adminPage.fill("#password", process.env.ADMIN_PASSWORD ?? "Admin123!");
  const adminUsersResponse = adminPage.waitForResponse(
    (response) => response.url().includes("/api/admin/users"),
    { timeout: 45000 },
  );
  await adminPage.getByRole("button", { name: /^Masuk$/ }).click();
  await adminPage.waitForURL("**/admin", { timeout: 45000 });
  await adminUsersResponse;
  await adminPage.getByRole("heading", { name: /Manajemen User/i }).waitFor({ timeout: 30000 });
  await adminPage.waitForTimeout(1200);
  await adminPage.screenshot({ path: `${shots}/admin.png`, fullPage: false });
  await adminPage.waitForLoadState("networkidle");

  // Sidebar logout (no need to open the profile page).
  await adminPage.locator("aside").getByRole("button", { name: /Keluar dari akun/ }).click();
  await adminPage.waitForURL(/\/login\?reason=logout/, { timeout: 20000 });
  await adminPage.getByText(/Anda telah keluar/i).waitFor({ timeout: 10000 });
  await adminPage.waitForLoadState("networkidle");
  const afterLogout = await adminPage.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
  const landedOnLogin = adminPage.url().includes("/login");
  if (!landedOnLogin) throw new Error(`logout did not protect /admin (status ${afterLogout?.status()}, url ${adminPage.url()})`);
  await adminContext.close();

  await context.close();
  await browser.close();

  const filteredConsole = consoleErrors.filter(
    (message) =>
      !message.includes("favicon") &&
      !message.includes("Download the React DevTools") &&
      !message.includes("SpeechSynthesis"),
  );

  console.log(`Screenshots written to ${shots}/`);
  if (filteredConsole.length) {
    console.log("\nConsole errors:");
    filteredConsole.forEach((message) => console.log(` - ${message.slice(0, 300)}`));
  }
  if (pageErrors.length) {
    console.log("\nPage errors:");
    pageErrors.forEach((message) => console.log(` - ${message.slice(0, 300)}`));
  }
  if (failedRequests.length) {
    console.log("\nFailed requests:");
    failedRequests.forEach((message) => console.log(` - ${message.slice(0, 300)}`));
  }
  if (filteredConsole.length || pageErrors.length) {
    process.exitCode = 1;
  } else {
    console.log("No client-side console or page errors.");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanup().catch(() => undefined);
    process.exit(process.exitCode ?? 0);
  });
