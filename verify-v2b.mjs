import { chromium } from "playwright";
import { mkdirSync } from "fs";
const SHOT = "C:/Projects/memoryverse/verify-shots";
mkdirSync(SHOT, { recursive: true });
const log = (...a) => console.log("[v2b]", ...a);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 850 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));
await page.addInitScript(() => {
  window.__osc = 0;
  const O = window.AudioContext || window.webkitAudioContext;
  if (O) { const o = O.prototype.createOscillator; O.prototype.createOscillator = function(){ const n=o.call(this); const s=n.start.bind(n); n.start=(...a)=>{window.__osc++;return s(...a);}; return n; }; }
});

await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(500);

// FIX 1: single-line title, big
const h1 = page.locator("h1");
const h1text = await h1.textContent();
const h1box = await h1.boundingBox();
const innerHTML = await h1.evaluate((el) => el.innerHTML);
log("FIX1 title text:", JSON.stringify(h1text), "| has <br>:", /<br/i.test(innerHTML), "| font px:", Math.round(parseFloat(await h1.evaluate((el)=>getComputedStyle(el).fontSize))), "| width px:", Math.round(h1box.width));

// FIX (audio): single sound toggle button
const audioBtns = await page.locator('button[title$="Sound on"], button[title$="Sound off"]').count();
const allTopBtns = await page.locator('.fixed.top-4 button').count();
log("FIX(audio) top-right toggle buttons (expect 1):", allTopBtns);

await page.screenshot({ path: `${SHOT}/v2b-01-home.png` });

// Begin sci-fi
await page.getByRole("button", { name: /Begin/ }).click();
await page.waitForTimeout(700);

// FIX 2a: NO hover name — no [title] tooltips on objects; no visible label text during observe
const titleAttrs = await page.locator("[data-object][title]").count();
const objWrappers = await page.locator("[data-object]").count();
// hover the first object and check no label text appears
await page.locator("[data-object]").first().hover();
await page.waitForTimeout(200);
const labelsVisible = await page.locator("[data-object] span").count();
log("FIX2a objects:", objWrappers, "| with title-tooltip (expect 0):", titleAttrs, "| label spans during observe (expect 0):", labelsVisible);

// FIX 2b: bigger colored icons — svg present with fill attributes (colored, not monochrome stroke)
const firstSvgHTML = await page.locator("[data-object] svg").first().evaluate((el) => el.innerHTML);
const iconBox = await page.locator("[data-object] svg").first().boundingBox();
log("FIX2b icon px size:", Math.round(iconBox.width), "| has fill= (colored):", /fill="#/.test(firstSvgHTML));
await page.screenshot({ path: `${SHOT}/v2b-02-observe-scifi.png` });

// go to select mode (90's) to test FIX 3 (jingle) + FIX 4 (no missing icons)
await page.getByRole("button", { name: /I'm ready/ }).click();
await page.waitForTimeout(300);
// recall chooser -> select
await page.getByRole("button", { name: /Select them/ }).click();
await page.waitForTimeout(300);
const tiles = page.locator(".grid button");
const tileCount = await tiles.count();
// FIX 4: every tile has an svg with non-empty content
let emptyIcons = 0;
for (let i = 0; i < tileCount; i++) {
  const html = await tiles.nth(i).locator("svg").evaluate((el) => el.innerHTML).catch(() => "");
  if (!html || html.length < 5) emptyIcons++;
}
log("FIX4 select tiles:", tileCount, "| tiles with empty/missing icon (expect 0):", emptyIcons);

// FIX 3: clicking a tile fires the jingle (oscillators increase)
const oscBefore = await page.evaluate(() => window.__osc);
await tiles.nth(0).click();
await page.waitForTimeout(200);
const oscAfter = await page.evaluate(() => window.__osc);
log("FIX3 jingle on select: oscillators", oscBefore, "->", oscAfter, "(expect increase)");
await page.screenshot({ path: `${SHOT}/v2b-03-select.png` });

// finish to results to confirm names DO appear there
await tiles.nth(1).click();
await page.getByRole("button", { name: /Submit/ }).click();
await page.waitForTimeout(1200);
const resultLabels = await page.locator("[data-object] span").count();
log("results screen object labels visible (expect > 0):", resultLabels);
await page.screenshot({ path: `${SHOT}/v2b-04-results.png` });

log("CONSOLE ERRORS:", errors.length ? JSON.stringify(errors.slice(0,5)) : "none");
await browser.close();
log("DONE");
