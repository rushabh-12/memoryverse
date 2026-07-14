import { chromium } from "playwright";
import { mkdirSync } from "fs";
const SHOT = "C:/Projects/memoryverse/verify-shots";
mkdirSync(SHOT, { recursive: true });
const log = (...a) => console.log("[v2]", ...a);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 850 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

// instrument audio nodes
await page.addInitScript(() => {
  window.__sfx = { osc: 0, buf: 0 };
  const O = window.AudioContext || window.webkitAudioContext;
  if (O) {
    const origOsc = O.prototype.createOscillator;
    O.prototype.createOscillator = function () { const o = origOsc.call(this); const s = o.start.bind(o); o.start = (...a) => { window.__sfx.osc++; return s(...a); }; return o; };
    const origBuf = O.prototype.createBufferSource;
    O.prototype.createBufferSource = function () { const b = origBuf.call(this); const s = b.start.bind(b); b.start = (...a) => { window.__sfx.buf++; return s(...a); }; return b; };
  }
  window.__music = [];
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { window.__music.push(this.currentSrc || this.src); return play.call(this).catch(()=>{}); };
});

await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(600);

// HOME (sci-fi default) full screen check
const homeBox = await page.locator("div.fixed.inset-0").first().boundingBox();
const vp = page.viewportSize();
log("home fills viewport:", homeBox && homeBox.width >= vp.width - 2 && homeBox.height >= vp.height - 2, JSON.stringify(homeBox));
const starCount = await page.locator("div.fixed.inset-0 span").count();
log("home star/dust elements:", starCount);
await page.screenshot({ path: `${SHOT}/v2-01-home-scifi.png` });

// tagline check (sci-fi)
const tagSci = await page.locator("text=Every memory tells a story").count();
log("scifi tagline present:", tagSci > 0);

// toggle to 90's -> hero changes, tagline still common
await page.getByRole("button", { name: /90's Room/ }).click();
await page.waitForTimeout(700);
await page.screenshot({ path: `${SHOT}/v2-02-home-nineties.png` });
const tag90 = await page.locator("text=Every memory tells a story").count();
log("90s tagline common 'Every memory tells a story':", tag90 > 0);
log("music play() calls after toggle:", JSON.stringify(await page.evaluate(() => window.__music)));

// back to sci-fi and Begin
await page.getByRole("button", { name: /Sci-Fi Lab/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Begin/ }).click();
await page.waitForTimeout(700);
await page.screenshot({ path: `${SHOT}/v2-03-observe-scifi.png` });
const sprites = await page.locator("div[title]").count();
const titles = await page.locator("div[title]").evaluateAll((els) => els.map((e) => e.getAttribute("title")));
log("scifi observe sprite count:", sprites, "->", titles.join(", "));
const svgInRoom = await page.locator("div[title] svg").count();
log("objects rendered as SVG (not emoji):", svgInRoom, "(expect == sprite count)");

// recall -> type 2 real + 1 wrong
await page.getByRole("button", { name: /I'm ready/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Type them/ }).click();
const input = page.locator('input[placeholder="type an object…"]');
for (const t of titles.slice(0, 2)) { await input.fill(t); await input.press("Enter"); }
await input.fill("dragon"); await input.press("Enter");
await page.getByRole("button", { name: /Submit/ }).click();
await page.waitForTimeout(1400);
await page.screenshot({ path: `${SHOT}/v2-04-results-scifi.png` });
const body = await page.textContent("body");
log("scifi results score:", (body.match(/(\d+)\s*points/) || [])[1], "acc:", (body.match(/(\d+)% accuracy/) || [])[0]);
log("green rings:", await page.locator(".text-\\[\\#67f7a3\\]").count(), "red rings:", await page.locator(".text-\\[\\#ff6f7a\\]").count());

// play again -> 90's -> select mode
await page.getByRole("button", { name: /Play again/ }).click();
await page.waitForTimeout(400);
await page.getByRole("button", { name: /90's Room/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Begin/ }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: `${SHOT}/v2-05-observe-nineties.png` });
const n90sprites = await page.locator("div[title]").count();
log("90s observe sprite count:", n90sprites);
await page.getByRole("button", { name: /I'm ready/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Select them/ }).click();
await page.waitForTimeout(200);
const tiles = await page.locator(".grid button").count();
log("90s select pool tiles (7 real + 6 decoy = 13):", tiles);
for (let i = 0; i < 3; i++) await page.locator(".grid button").nth(i).click();
await page.getByRole("button", { name: /Submit/ }).click();
await page.waitForTimeout(1200);
await page.screenshot({ path: `${SHOT}/v2-06-results-nineties.png` });
const body2 = await page.textContent("body");
log("90s results score:", (body2.match(/(\d+)\s*points/) || [])[1]);

// audio tally
log("TOTAL oscillators:", await page.evaluate(() => window.__sfx.osc), "buffers(static/noise):", await page.evaluate(() => window.__sfx.buf));
log("music play() srcs:", JSON.stringify(await page.evaluate(() => window.__music.map(s => s.split('/').pop()))));
log("CONSOLE ERRORS:", errors.length ? JSON.stringify(errors.slice(0, 5)) : "none");

await browser.close();
log("DONE");
