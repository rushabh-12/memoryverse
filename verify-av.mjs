import { chromium } from "playwright";
import { mkdirSync } from "fs";
const SHOT = "C:/Projects/memoryverse/verify-shots";
mkdirSync(SHOT, { recursive: true });
const log = (...a) => console.log("[av]", ...a);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 850 } });

// Instrument Web Audio BEFORE the app loads: count oscillator starts + ctx state.
await page.addInitScript(() => {
  window.__sfx = { osc: 0, freqs: [], ctxState: [] };
  const OrigCtx = window.AudioContext || window.webkitAudioContext;
  window.AudioContext = class extends OrigCtx {
    constructor(...a) {
      super(...a);
      window.__sfx.ctxState.push(this.state);
    }
    createOscillator() {
      const o = super.createOscillator();
      const origStart = o.start.bind(o);
      o.start = (...args) => {
        window.__sfx.osc++;
        window.__sfx.freqs.push(Math.round(o.frequency.value));
        return origStart(...args);
      };
      return o;
    }
  };
});

await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });

// ---- ANIMATION: capture fade-in mid-flight ----
await page.getByRole("button", { name: "Begin" }).click();
await page.waitForTimeout(120); // mid fade-in (anim is 0.4s + 60ms/object stagger)
// Sample opacity of each sprite right now — should be a spread of partial values if animating
const midOpacities = await page.locator("div[title]").evaluateAll((els) =>
  els.map((e) => Math.round(parseFloat(getComputedStyle(e).opacity) * 100) / 100)
);
await page.screenshot({ path: `${SHOT}/anim-01-fadein-120ms.png` });
log("sprite opacities @120ms (animating => mix of partials):", JSON.stringify(midOpacities));

await page.waitForTimeout(900); // let fade-in finish
const doneOpacities = await page.locator("div[title]").evaluateAll((els) =>
  els.map((e) => Math.round(parseFloat(getComputedStyle(e).opacity) * 100) / 100)
);
log("sprite opacities @settled (expect all ~1):", JSON.stringify(doneOpacities));

// sound fired so far (start() on Begin = 1)
log("sounds fired after Begin:", await page.evaluate(() => window.__sfx.osc));

// ---- go to results to test count-up animation + results sound ----
// Capture object names NOW (observe phase) — room is hidden during recall.
const titles = await page.locator("div[title]").evaluateAll((e) => e.map((x) => x.getAttribute("title")));
await page.getByRole("button", { name: /I'm ready/ }).click();
await page.waitForTimeout(250);
await page.getByRole("button", { name: /Type them/ }).click();
const input = page.locator('input[placeholder="type an object…"]');
for (const r of titles.slice(0, 3)) { await input.fill(r); await input.press("Enter"); }
await page.getByRole("button", { name: /Submit/ }).click();

// COUNT-UP: sample the big score number across early frames
const samples = [];
for (let i = 0; i < 6; i++) {
  const v = await page.locator(".text-5xl").first().textContent().catch(() => null);
  samples.push(v);
  await page.waitForTimeout(120);
}
log("score count-up samples (should rise then settle):", JSON.stringify(samples));
await page.screenshot({ path: `${SHOT}/anim-02-results-final.png` });

// ---- SOUND TALLY ----
const sfxState = await page.evaluate(() => window.__sfx);
log("TOTAL oscillators started:", sfxState.osc);
log("frequencies (Hz) of sounds fired:", JSON.stringify(sfxState.freqs));
log("AudioContext initial state(s):", JSON.stringify(sfxState.ctxState));

// ---- MUTE: toggle, then trigger a sound, confirm no new oscillator ----
await page.getByRole("button", { name: /Play again/ }).click();
await page.waitForTimeout(150);
await page.locator('button[title="Mute"]').click(); // mute
const beforeMuteBegin = (await page.evaluate(() => window.__sfx.osc));
await page.getByRole("button", { name: "Begin" }).click(); // would normally fire start sound
await page.waitForTimeout(150);
const afterMuteBegin = (await page.evaluate(() => window.__sfx.osc));
log(`muted Begin: oscillators ${beforeMuteBegin} -> ${afterMuteBegin} (expect NO increase)`);

await browser.close();
log("DONE");
