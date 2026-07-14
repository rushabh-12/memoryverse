import { chromium } from "playwright";

const SHOT = "C:/Projects/memoryverse/verify-shots";
import { mkdirSync } from "fs";
mkdirSync(SHOT, { recursive: true });

const log = (...a) => console.log("[verify]", ...a);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 850 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });

// --- START screen ---
await page.screenshot({ path: `${SHOT}/01-start.png` });
const title = await page.textContent("h1");
log("start title:", JSON.stringify(title));
if (!/MemoryVerse/.test(title)) throw new Error("Start title missing");

// --- Begin -> OBSERVE ---
await page.getByRole("button", { name: "Begin" }).click();
await page.waitForTimeout(700); // let objects fade in
await page.screenshot({ path: `${SHOT}/02-observe.png` });

// Count rendered object sprites (emoji spans inside the room)
const spriteCount = await page.locator("div[title]").count();
log("observe sprite count (expect 8):", spriteCount);

// Capture the labels of what's actually in the room via the title attrs
const titles = await page.locator("div[title]").evaluateAll((els) =>
  els.map((e) => e.getAttribute("title"))
);
log("room objects:", titles.join(", "));

// Check the timer text is present
const timerText = await page.textContent("body");
const timerMatch = timerText.match(/(\d+)s/);
log("timer shows:", timerMatch ? timerMatch[0] : "NONE");

// --- I'm ready -> RECALL chooser ---
await page.getByRole("button", { name: /I'm ready/ }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOT}/03-recall-chooser.png` });
const chooser = await page.textContent("h2");
log("recall chooser heading:", JSON.stringify(chooser));

// --- Choose TYPE mode ---
await page.getByRole("button", { name: /Type them/ }).click();
await page.waitForTimeout(200);

// Type two REAL objects (from the captured titles) + one wrong guess
const real = titles.slice(0, 2); // two real labels
const input = page.locator('input[placeholder="type an object…"]');
for (const r of real) {
  await input.fill(r);
  await input.press("Enter");
}
await input.fill("dragon"); // deliberate wrong guess
await input.press("Enter");
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOT}/04-recall-typed.png` });
log("typed guesses:", [...real, "dragon"].join(", "));

// --- Submit -> RESULTS ---
await page.getByRole("button", { name: /Submit/ }).click();
await page.waitForTimeout(900); // count-up + ring animation
await page.screenshot({ path: `${SHOT}/05-results.png` });

const bodyText = await page.textContent("body");
const scoreMatch = bodyText.match(/(\d+)\s*points/);
const accMatch = bodyText.match(/(\d+)% accuracy/);
log("results score:", scoreMatch ? scoreMatch[1] : "NONE");
log("results accuracy:", accMatch ? accMatch[0] : "NONE");

// Count green (correct) and red (missed) rings
const greenRings = await page.locator(".ring-green-400").count();
const redRings = await page.locator(".ring-red-400").count();
log("green(correct) rings:", greenRings, " red(missed) rings:", redRings);

// Wrong guess listed?
const wrongListed = /dragon/.test(bodyText);
log("wrong guess 'dragon' shown on results:", wrongListed);

// Tally numbers
const correctTally = await page.locator(".text-green-400").first().textContent().catch(() => "?");
log("correct tally cell:", correctTally);

// --- Play again -> back to START ---
await page.getByRole("button", { name: /Play again/ }).click();
await page.waitForTimeout(300);
const backTitle = await page.textContent("h1");
log("after play-again, title:", JSON.stringify(backTitle));
await page.screenshot({ path: `${SHOT}/06-playagain.png` });

// --- Second round: SELECT mode ---
await page.getByRole("button", { name: "Begin" }).click();
await page.waitForTimeout(400);
await page.getByRole("button", { name: /I'm ready/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Select them/ }).click();
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOT}/07-select-pool.png` });
const poolButtons = await page.locator(".grid button").count();
log("select pool tile count (expect 8 real + 6 decoys = 14):", poolButtons);
// select first 3 tiles
for (let i = 0; i < 3; i++) await page.locator(".grid button").nth(i).click();
await page.waitForTimeout(150);
await page.getByRole("button", { name: /Submit/ }).click();
await page.waitForTimeout(900);
await page.screenshot({ path: `${SHOT}/08-select-results.png` });
const selBody = await page.textContent("body");
const selScore = selBody.match(/(\d+)\s*points/);
log("select-mode results score:", selScore ? selScore[1] : "NONE");

log("CONSOLE ERRORS:", errors.length ? JSON.stringify(errors) : "none");
await browser.close();
log("DONE");
