# MemoryVerse v2 — Graphics & Theme Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Replace emoji with hand-authored line-art SVG icons, add a selectable **Sci-fi** and **90's** theme (chosen after Begin), furnish both rooms with bigger objects on surface slots, add an animated logo, and add smart background music + reveal SFX — keeping `npm run dev` as the only setup.

**Architecture:** Extends the working v1 (Vite + React + Tailwind + Vitest). New `choose-theme` phase in the reducer. Objects render via a recolorable `<Icon>` component fed by a hand-authored SVG path map. Two CSS-drawn room components share a slot-layout contract; `buildRound` assigns objects to surface slots (pure, tested). A `music.js` controller plays a best-effort CC0 loop and a synthesized ambient tone by phase.

**Tech Stack:** Vite, React 18/19, Tailwind, Vitest, Web Audio API (SFX + synth ambient), HTML `<audio>` (music loop).

**Environment:** Windows, PowerShell + Bash available. **NOT a git repo, git is SKIPPED** — omit all commits; after each task's checks pass, pause for review. Work from `C:\Projects\memoryverse`.

**Decision baked in:** Object icons are **hand-authored** line-art SVGs (matching the approved mockup style), not downloaded from game-icons.net — for build reliability and zero setup. The `<Icon>` component keeps real game-icons SVGs a drop-in swap later. No icon attribution needed.

---

## File Structure (new / changed)

```
src/
  game/
    reducer.js        # CHANGE: add BEGIN + CHOOSE_THEME, choose-theme phase
    buildRound.js     # CHANGE: slot-aware placement
    score.js          # UNCHANGED
    sfx.js            # UNCHANGED (success/miss now actually called)
    music.js          # NEW: music loop + synth ambient controller
  themes/
    nineties.js       # CHANGE: add `icon` per object + `slots`
    scifi.js          # NEW
  components/
    Icon.jsx          # NEW: recolorable inline SVG by id
    icons.js          # NEW: id -> SVG inner-markup map (hand-authored)
    Logo.jsx          # NEW: animated orb + centered title
    ChooseTheme.jsx   # NEW: theme picker
    ObjectSprite.jsx  # CHANGE: render <Icon> not emoji
    RoomScene.jsx     # CHANGE: pick room by theme, place into slots
    Timer.jsx         # UNCHANGED
    Results.jsx       # CHANGE: per-object reveal SFX
    RecallTypeInput.jsx / RecallSelectInput.jsx  # CHANGE: label-only (no emoji)
    rooms/
      SciFiRoom.jsx   # NEW
      NinetiesRoom.jsx# NEW
  test/
    buildRound.test.js # CHANGE: slot-aware tests
    reducer.test.js    # CHANGE: new actions
    score.test.js      # UNCHANGED
public/
  audio/              # NEW: music-loop.mp3 (best-effort), .gitkeep
index.html            # CHANGE: favicon
```

---

### Task 1: Hand-authored icon set + recolorable `Icon` component

**Files:**
- Create: `src/components/icons.js`
- Create: `src/components/Icon.jsx`

Each icon is the *inner* SVG markup (strokes only, no fill) for a `0 0 100 100` viewBox. `Icon` wraps them in an `<svg>` whose stroke uses `currentColor`, so a parent's text color (set per theme / per highlight) recolors it.

- [ ] **Step 1: Create the icon markup map**

Create `src/components/icons.js`. Provide line-art for every object id used by both themes (90's: tv, vcr, telephone, lamp, clock, painting, window, sofa, chair, rug, plant, books, radio, guitar, cassette; sci-fi: canister, datapad, helmet, robot, beaker, keycard, blaster, reactor, satellite, capsule, console, hologram, wrench, battery, visor). Keep each a few simple strokes:
```js
// Inner SVG markup for a 0 0 100 100 viewBox. Strokes only; color via currentColor.
export const ICONS = {
  // --- 90's ---
  tv: '<rect x="22" y="30" width="48" height="40" rx="5"/><rect x="30" y="38" width="32" height="24" rx="2"/><line x1="74" y1="40" x2="80" y2="40"/><line x1="74" y1="52" x2="80" y2="52"/>',
  vcr: '<rect x="20" y="40" width="60" height="24" rx="4"/><line x1="30" y1="52" x2="50" y2="52"/><circle cx="64" cy="52" r="4"/>',
  telephone: '<rect x="28" y="44" width="44" height="22" rx="6"/><path d="M30 44 a20 20 0 0 1 40 0"/><line x1="50" y1="30" x2="50" y2="24"/>',
  lamp: '<path d="M38 30 h24 l8 22 h-40 z"/><line x1="50" y1="52" x2="50" y2="78"/><line x1="38" y1="78" x2="62" y2="78"/>',
  clock: '<circle cx="50" cy="50" r="26"/><line x1="50" y1="50" x2="50" y2="32"/><line x1="50" y1="50" x2="64" y2="56"/>',
  painting: '<rect x="26" y="26" width="48" height="48" rx="3"/><path d="M34 62 l12 -16 l8 10 l8 -12 l6 18"/>',
  window: '<rect x="26" y="22" width="48" height="56" rx="2"/><line x1="50" y1="22" x2="50" y2="78"/><line x1="26" y1="50" x2="74" y2="50"/>',
  sofa: '<rect x="20" y="46" width="60" height="24" rx="8"/><path d="M20 50 a8 8 0 0 1 16 0"/><path d="M64 50 a8 8 0 0 1 16 0"/>',
  chair: '<rect x="34" y="30" width="6" height="44"/><rect x="34" y="56" width="32" height="6"/><line x1="40" y1="62" x2="40" y2="76"/><line x1="60" y1="62" x2="60" y2="76"/>',
  rug: '<ellipse cx="50" cy="54" rx="32" ry="14"/><ellipse cx="50" cy="54" rx="20" ry="8"/>',
  plant: '<path d="M40 74 h20 l-3 -18 h-14 z"/><path d="M50 56 c-14 -6 -16 -22 0 -26 c16 4 14 20 0 26"/>',
  books: '<rect x="30" y="30" width="40" height="44" rx="3"/><line x1="38" y1="30" x2="38" y2="74"/><line x1="46" y1="36" x2="64" y2="36"/>',
  radio: '<rect x="24" y="36" width="52" height="32" rx="5"/><circle cx="38" cy="52" r="8"/><line x1="54" y1="44" x2="70" y2="44"/><line x1="54" y1="52" x2="70" y2="52"/>',
  guitar: '<circle cx="42" cy="62" r="16"/><circle cx="42" cy="62" r="5"/><rect x="54" y="24" width="8" height="34" rx="3"/>',
  cassette: '<rect x="22" y="34" width="56" height="34" rx="4"/><circle cx="40" cy="51" r="6"/><circle cx="60" cy="51" r="6"/>',
  // --- Sci-fi ---
  canister: '<rect x="32" y="20" width="36" height="62" rx="10"/><line x1="32" y1="40" x2="68" y2="40"/><circle cx="50" cy="58" r="8"/>',
  datapad: '<rect x="22" y="26" width="56" height="48" rx="6"/><line x1="32" y1="40" x2="68" y2="40"/><line x1="32" y1="52" x2="60" y2="52"/>',
  helmet: '<path d="M25 55 a25 25 0 0 1 50 0 v14 h-50 z"/><rect x="33" y="50" width="34" height="16" rx="6"/>',
  robot: '<rect x="30" y="34" width="40" height="38" rx="8"/><circle cx="42" cy="50" r="5"/><circle cx="58" cy="50" r="5"/><line x1="50" y1="34" x2="50" y2="22"/><circle cx="50" cy="18" r="5"/>',
  beaker: '<path d="M42 24 v26 l-16 30 a4 4 0 0 0 4 6 h40 a4 4 0 0 0 4-6 l-16-30 v-26"/><line x1="38" y1="24" x2="62" y2="24"/>',
  keycard: '<rect x="26" y="34" width="48" height="32" rx="5"/><circle cx="40" cy="50" r="7"/><line x1="54" y1="46" x2="70" y2="46"/>',
  blaster: '<path d="M24 46 h34 v10 h-10 l-4 10 h-8 v-10 h-12 z"/><line x1="40" y1="46" x2="40" y2="40"/>',
  reactor: '<circle cx="50" cy="50" r="24"/><circle cx="50" cy="50" r="8"/><line x1="50" y1="26" x2="50" y2="38"/><line x1="50" y1="62" x2="50" y2="74"/>',
  satellite: '<rect x="42" y="42" width="16" height="16" rx="2"/><line x1="42" y1="50" x2="22" y2="50"/><line x1="58" y1="50" x2="78" y2="50"/><rect x="14" y="42" width="10" height="16"/><rect x="76" y="42" width="10" height="16"/>',
  capsule: '<rect x="30" y="24" width="40" height="52" rx="20"/><line x1="30" y1="50" x2="70" y2="50"/>',
  console: '<rect x="22" y="34" width="56" height="36" rx="4"/><rect x="30" y="42" width="40" height="14" rx="2"/><circle cx="34" cy="63" r="3"/><circle cx="46" cy="63" r="3"/>',
  hologram: '<path d="M30 70 h40"/><path d="M40 70 l10 -34 l10 34"/><ellipse cx="50" cy="34" rx="10" ry="4"/>',
  wrench: '<path d="M30 70 l22 -22"/><path d="M58 30 a12 12 0 1 0 12 12 l-8 -8 l-4 4 z"/>',
  battery: '<rect x="26" y="36" width="44" height="28" rx="4"/><rect x="70" y="44" width="6" height="12"/><line x1="40" y1="50" x2="56" y2="50"/>',
  visor: '<path d="M24 46 a26 14 0 0 1 52 0 a26 10 0 0 1 -52 0 z"/>',
};
```

- [ ] **Step 2: Create the `Icon` component**

Create `src/components/Icon.jsx`:
```jsx
import { ICONS } from "./icons.js";

export default function Icon({ id, className = "", style }) {
  const markup = ICONS[id] || "";
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={{ fill: "none", stroke: "currentColor", strokeWidth: 5, vectorEffect: "non-scaling-stroke", ...style }}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
```

- [ ] **Step 3: Verify it compiles**

Run from `C:\Projects\memoryverse`: `npm run build`. Expected: clean build. (No unit test for presentational SVG; verified visually later.) **Pause for review.**

---

### Task 2: Slot-aware `buildRound` (TDD)

**Files:**
- Modify: `src/game/buildRound.js`
- Modify: `src/test/buildRound.test.js`

Themes now provide `slots = { shelf:[{x,y}...], surface:[{x,y}...], floor:[{x,y}...] }`. `buildRound` assigns each picked object to a distinct slot and jitters it.

- [ ] **Step 1: Replace the test file**

Replace `src/test/buildRound.test.js`:
```js
import { describe, it, expect } from "vitest";
import { buildRound } from "../game/buildRound.js";

const theme = {
  id: "t",
  objects: [
    { id: "a", label: "A", icon: "tv", zone: "shelf" },
    { id: "b", label: "B", icon: "vcr", zone: "shelf" },
    { id: "c", label: "C", icon: "lamp", zone: "floor" },
    { id: "d", label: "D", icon: "chair", zone: "floor" },
    { id: "e", label: "E", icon: "sofa", zone: "surface" },
  ],
  slots: {
    shelf: [{ x: 20, y: 30 }, { x: 50, y: 30 }, { x: 80, y: 30 }],
    surface: [{ x: 30, y: 70 }, { x: 60, y: 70 }],
    floor: [{ x: 20, y: 85 }, { x: 50, y: 85 }, { x: 80, y: 85 }],
  },
};

function fakeRng(values) {
  let i = 0;
  return () => values[i++ % values.length];
}

describe("buildRound (slot-aware)", () => {
  it("returns exactly `count` objects when slots allow", () => {
    const r = buildRound(theme, 3, fakeRng([0.1, 0.5, 0.9, 0.3]));
    expect(r.objects).toHaveLength(3);
  });

  it("clamps to the number of available objects", () => {
    const r = buildRound(theme, 99, fakeRng([0.4]));
    expect(r.objects).toHaveLength(5);
  });

  it("clamps to total slot capacity", () => {
    const small = { ...theme, slots: { shelf: [{ x: 10, y: 10 }], surface: [], floor: [] } };
    const r = buildRound(small, 5, fakeRng([0.4]));
    expect(r.objects).toHaveLength(1);
  });

  it("never places two objects in the same slot position", () => {
    const r = buildRound(theme, 5, fakeRng([0.2, 0.7, 0.4, 0.9, 0.1]));
    const keys = r.objects.map((o) => `${Math.round(o.x)},${Math.round(o.y)}`);
    // jitter is small; base slots are far apart, so rounded buckets stay distinct
    expect(new Set(r.objects.map((o) => o.slotIndex)).size).toBe(5);
  });

  it("keeps x and y within 0-100", () => {
    const r = buildRound(theme, 5, fakeRng([0, 0.999, 0.5, 0.25, 0.75]));
    for (const o of r.objects) {
      expect(o.x).toBeGreaterThanOrEqual(0);
      expect(o.x).toBeLessThanOrEqual(100);
      expect(o.y).toBeGreaterThanOrEqual(0);
      expect(o.y).toBeLessThanOrEqual(100);
    }
  });

  it("carries through the theme id and preserves icon/label/synonyms", () => {
    const r = buildRound(theme, 1, fakeRng([0.3]));
    expect(r.themeId).toBe("t");
    expect(r.objects[0]).toHaveProperty("icon");
    expect(r.objects[0]).toHaveProperty("label");
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test`. Expected: buildRound tests FAIL (old signature ignores slots / no `slotIndex`).

- [ ] **Step 3: Rewrite `buildRound`**

Replace `src/game/buildRound.js`:
```js
const JITTER = 4; // +/- percent within a slot
const clamp = (v) => Math.max(0, Math.min(100, v));

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function jitter(base, rng) {
  return clamp(base + (rng() * 2 - 1) * JITTER);
}

// Flatten a theme's slots into a single list of {x,y}.
function allSlots(theme) {
  return Object.values(theme.slots || {}).flat();
}

export function buildRound(theme, count, rng = Math.random) {
  const slots = allSlots(theme);
  const n = Math.min(count, theme.objects.length, slots.length);

  const pickedObjects = shuffle(theme.objects, rng).slice(0, n);
  const pickedSlots = shuffle(slots.map((s, i) => ({ ...s, i })), rng).slice(0, n);

  const objects = pickedObjects.map((o, idx) => {
    const slot = pickedSlots[idx];
    return {
      ...o,
      x: jitter(slot.x, rng),
      y: jitter(slot.y, rng),
      slotIndex: slot.i,
    };
  });

  return { themeId: theme.id, objects };
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test`. Expected: all buildRound + score + (old) reducer tests pass except reducer tests are updated in Task 3. buildRound + score green now. **Pause for review.**

---

### Task 3: Reducer — `BEGIN` + `CHOOSE_THEME` (TDD)

**Files:**
- Modify: `src/game/reducer.js`
- Modify: `src/test/reducer.test.js`

- [ ] **Step 1: Replace the reducer test file**

Replace `src/test/reducer.test.js`:
```js
import { describe, it, expect } from "vitest";
import { gameReducer, initialState } from "../game/reducer.js";

const round = { themeId: "scifi", objects: [{ id: "a", x: 10, y: 10 }] };
const result = { correct: ["a"], missed: [], wrong: [], accuracy: 100, score: 10 };

describe("gameReducer", () => {
  it("starts at the start phase", () => {
    expect(initialState.phase).toBe("start");
    expect(initialState.round).toBeNull();
    expect(initialState.themeId).toBeNull();
  });

  it("BEGIN moves to choose-theme", () => {
    const s = gameReducer(initialState, { type: "BEGIN" });
    expect(s.phase).toBe("choose-theme");
  });

  it("CHOOSE_THEME moves to observe, stores round + themeId", () => {
    const begun = { phase: "choose-theme", round: null, result: null, themeId: null };
    const s = gameReducer(begun, { type: "CHOOSE_THEME", round, themeId: "scifi" });
    expect(s.phase).toBe("observe");
    expect(s.round).toBe(round);
    expect(s.themeId).toBe("scifi");
    expect(s.result).toBeNull();
  });

  it("END_OBSERVE moves observe -> recall", () => {
    const s = gameReducer({ phase: "observe", round, result: null, themeId: "scifi" }, { type: "END_OBSERVE" });
    expect(s.phase).toBe("recall");
  });

  it("SUBMIT_RECALL moves recall -> results, stores result", () => {
    const s = gameReducer({ phase: "recall", round, result: null, themeId: "scifi" }, { type: "SUBMIT_RECALL", result });
    expect(s.phase).toBe("results");
    expect(s.result).toBe(result);
  });

  it("RESET returns to initial state", () => {
    const s = gameReducer({ phase: "results", round, result, themeId: "scifi" }, { type: "RESET" });
    expect(s).toEqual(initialState);
  });

  it("ignores unknown actions", () => {
    expect(gameReducer(initialState, { type: "NOPE" })).toBe(initialState);
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test`. Expected: reducer tests FAIL.

- [ ] **Step 3: Rewrite the reducer**

Replace `src/game/reducer.js`:
```js
export const initialState = { phase: "start", round: null, result: null, themeId: null };

export function gameReducer(state, action) {
  switch (action.type) {
    case "BEGIN":
      return { ...initialState, phase: "choose-theme" };
    case "CHOOSE_THEME":
      return { phase: "observe", round: action.round, themeId: action.themeId, result: null };
    case "END_OBSERVE":
      return { ...state, phase: "recall" };
    case "SUBMIT_RECALL":
      return { ...state, phase: "results", result: action.result };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test`. Expected: all reducer + buildRound + score tests pass. **Pause for review.**

---

### Task 4: Theme data — update `nineties.js`, create `scifi.js`

**Files:**
- Modify: `src/themes/nineties.js`
- Create: `src/themes/scifi.js`

Each object gains an `icon` (key into `ICONS`). Each theme gains `slots`. `zone` is kept for readability but placement uses `slots`.

- [ ] **Step 1: Replace `nineties.js`**

Replace `src/themes/nineties.js`:
```js
export const nineties = {
  id: "nineties",
  name: "90's Living Room",
  objects: [
    { id: "tv",        label: "TV",        icon: "tv",        zone: "shelf",   synonyms: ["television"] },
    { id: "vcr",       label: "VCR",       icon: "vcr",       zone: "shelf",   synonyms: ["vhs", "tape"] },
    { id: "telephone", label: "Telephone", icon: "telephone", zone: "surface", synonyms: ["phone"] },
    { id: "lamp",      label: "Lamp",      icon: "lamp",      zone: "surface" },
    { id: "clock",     label: "Clock",     icon: "clock",     zone: "shelf" },
    { id: "painting",  label: "Painting",  icon: "painting",  zone: "shelf",   synonyms: ["picture", "frame"] },
    { id: "window",    label: "Window",    icon: "window",    zone: "shelf" },
    { id: "sofa",      label: "Sofa",      icon: "sofa",      zone: "floor",   synonyms: ["couch"] },
    { id: "chair",     label: "Chair",     icon: "chair",     zone: "floor" },
    { id: "rug",       label: "Rug",       icon: "rug",       zone: "floor",   synonyms: ["carpet"] },
    { id: "plant",     label: "Plant",     icon: "plant",     zone: "floor" },
    { id: "books",     label: "Books",     icon: "books",     zone: "shelf",   synonyms: ["book"] },
    { id: "radio",     label: "Radio",     icon: "radio",     zone: "floor" },
    { id: "guitar",    label: "Guitar",    icon: "guitar",    zone: "floor" },
    { id: "cassette",  label: "Cassette",  icon: "cassette",  zone: "shelf",   synonyms: ["walkman"] },
  ],
  decoys: ["umbrella", "laptop", "microwave", "skateboard", "trophy", "candle"],
  slots: {
    shelf:   [{ x: 70, y: 24 }, { x: 84, y: 24 }, { x: 56, y: 26 }],
    surface: [{ x: 16, y: 40 }, { x: 30, y: 42 }],
    floor:   [{ x: 18, y: 78 }, { x: 38, y: 82 }, { x: 56, y: 80 }, { x: 78, y: 80 }, { x: 90, y: 78 }],
  },
};
```

- [ ] **Step 2: Create `scifi.js`**

Create `src/themes/scifi.js`:
```js
export const scifi = {
  id: "scifi",
  name: "Sci-Fi Lab",
  objects: [
    { id: "canister",  label: "Canister",  icon: "canister",  zone: "shelf",   synonyms: ["tank", "cylinder"] },
    { id: "datapad",   label: "Data Pad",  icon: "datapad",   zone: "shelf",   synonyms: ["tablet", "pad"] },
    { id: "helmet",    label: "Helmet",    icon: "helmet",    zone: "surface", synonyms: ["visor"] },
    { id: "robot",     label: "Robot",     icon: "robot",     zone: "floor",   synonyms: ["droid", "bot"] },
    { id: "beaker",    label: "Beaker",    icon: "beaker",    zone: "shelf",   synonyms: ["flask"] },
    { id: "keycard",   label: "Keycard",   icon: "keycard",   zone: "surface", synonyms: ["card", "keypass"] },
    { id: "blaster",   label: "Blaster",   icon: "blaster",   zone: "surface", synonyms: ["gun", "laser"] },
    { id: "reactor",   label: "Reactor",   icon: "reactor",   zone: "floor",   synonyms: ["core"] },
    { id: "satellite", label: "Satellite", icon: "satellite", zone: "shelf",   synonyms: ["probe"] },
    { id: "capsule",   label: "Capsule",   icon: "capsule",   zone: "floor",   synonyms: ["pod"] },
    { id: "console",   label: "Console",   icon: "console",   zone: "floor",   synonyms: ["terminal", "computer"] },
    { id: "hologram",  label: "Hologram",  icon: "hologram",  zone: "floor",   synonyms: ["holo"] },
    { id: "wrench",    label: "Wrench",    icon: "wrench",    zone: "surface",  synonyms: ["tool", "spanner"] },
    { id: "battery",   label: "Battery",   icon: "battery",   zone: "shelf",   synonyms: ["cell", "power"] },
    { id: "visor",     label: "Visor",     icon: "visor",     zone: "shelf",   synonyms: ["goggles"] },
  ],
  decoys: ["teapot", "umbrella", "sandwich", "skateboard", "violin", "cactus"],
  slots: {
    shelf:   [{ x: 18, y: 40 }, { x: 40, y: 40 }, { x: 62, y: 40 }, { x: 84, y: 40 }],
    surface: [{ x: 28, y: 58 }, { x: 52, y: 58 }],
    floor:   [{ x: 16, y: 82 }, { x: 38, y: 84 }, { x: 58, y: 82 }, { x: 80, y: 84 }],
  },
};
```

- [ ] **Step 3: Verify**

Run: `npm test` (still green) and `npm run build` (clean). **Pause for review.**

---

### Task 5: Room components + slot-driven `RoomScene`

**Files:**
- Create: `src/components/rooms/SciFiRoom.jsx`
- Create: `src/components/rooms/NinetiesRoom.jsx`
- Modify: `src/components/ObjectSprite.jsx`
- Modify: `src/components/RoomScene.jsx`
- Modify: `src/index.css` (theme glow keyframes — keep existing fadeIn)

- [ ] **Step 1: Create `SciFiRoom`**

Create `src/components/rooms/SciFiRoom.jsx`:
```jsx
export default function SciFiRoom({ children }) {
  return (
    <div className="relative w-full max-w-3xl mx-auto aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
         style={{ background: "radial-gradient(120% 80% at 50% 0%, #1b2740 0%, #0b1020 60%, #05070f 100%)" }}>
      {/* panel grid wall */}
      <div className="absolute inset-x-0 top-0 h-[58%]"
           style={{ backgroundImage: "linear-gradient(rgba(80,140,200,.10) 1px, transparent 1px), linear-gradient(90deg, rgba(80,140,200,.10) 1px, transparent 1px)", backgroundSize: "56px 44px" }} />
      {/* viewport */}
      <div className="absolute left-1/2 -translate-x-1/2 top-[8%] w-[34%] h-[26%] rounded-[50%] overflow-hidden"
           style={{ background: "radial-gradient(circle at 30% 30%, #14213f, #060814)", border: "3px solid rgba(70,200,255,.5)", boxShadow: "0 0 24px rgba(60,180,255,.45) inset" }}>
        <div className="absolute rounded-full" style={{ right: "16%", top: "26%", width: 28, height: 28, background: "radial-gradient(circle at 30% 30%, #6fd0ff, #14618f)", boxShadow: "0 0 16px rgba(80,200,255,.6)" }} />
      </div>
      {/* console shelf line */}
      <div className="absolute left-[6%] right-[6%] top-[38%] h-[6px] rounded"
           style={{ background: "linear-gradient(#1a2c4a,#0c1830)", boxShadow: "0 0 16px rgba(50,170,230,.5)" }} />
      {/* floor */}
      <div className="absolute inset-x-0 bottom-0 h-[40%]"
           style={{ background: "linear-gradient(#0a1530,#060a16)", borderTop: "2px solid rgba(60,200,255,.35)" }} />
      {children}
    </div>
  );
}
```

- [ ] **Step 2: Create `NinetiesRoom`**

Create `src/components/rooms/NinetiesRoom.jsx`:
```jsx
export default function NinetiesRoom({ children }) {
  return (
    <div className="relative w-full max-w-3xl mx-auto aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
         style={{ background: "linear-gradient(#caa978 0 60%, #6b4a2a 60% 62%, #84572b 62% 100%)" }}>
      {/* wallpaper */}
      <div className="absolute inset-x-0 top-0 h-[60%]"
           style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(150,110,60,0) 0 30px, rgba(120,80,40,.18) 30px 32px)" }} />
      {/* window */}
      <div className="absolute top-[9%] left-[7%] w-[20%] h-[28%] rounded"
           style={{ background: "linear-gradient(#bfe3f2,#8fc6df)", border: "7px solid #efe4cf" }} />
      {/* wall shelf */}
      <div className="absolute right-[6%] top-[35%] w-[42%] h-[10px] rounded"
           style={{ background: "linear-gradient(#6b4a2a,#4e3318)", boxShadow: "0 6px 8px rgba(0,0,0,.3)" }} />
      {/* rug */}
      <div className="absolute bottom-[5%] left-1/2 -translate-x-1/2 w-[56%] h-[10%] rounded-[50%]"
           style={{ background: "radial-gradient(ellipse, #9a6b3b, #7d5026)", opacity: .55 }} />
      {children}
    </div>
  );
}
```

- [ ] **Step 3: Update `ObjectSprite` to render `<Icon>`**

Replace `src/components/ObjectSprite.jsx`:
```jsx
import Icon from "./Icon.jsx";

const HILITE = {
  correct: "text-[#67f7a3] drop-shadow-[0_0_8px_rgba(100,250,160,1)]",
  missed: "text-[#ff6f7a] drop-shadow-[0_0_8px_rgba(255,110,120,.95)]",
};

export default function ObjectSprite({ object, highlight, index = 0, baseColor }) {
  const colorClass = highlight ? HILITE[highlight] ?? "" : baseColor;
  return (
    <div
      className="absolute flex flex-col items-center -translate-x-1/2 -translate-y-1/2 animate-[fadeIn_0.4s_ease-out_forwards]"
      style={{ left: `${object.x}%`, top: `${object.y}%`, animationDelay: `${index * 60}ms`, opacity: 0 }}
      title={object.label}
    >
      <span className={`${colorClass} drop-shadow-[0_5px_4px_rgba(0,0,0,.55)]`}>
        <Icon id={object.icon} className="w-12 h-12 md:w-16 md:h-16" />
      </span>
      {highlight && (
        <span className="mt-1 text-xs font-semibold text-white bg-black/50 px-1.5 py-0.5 rounded">
          {object.label}
        </span>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Update `RoomScene` to choose the room + base color by theme**

Replace `src/components/RoomScene.jsx`:
```jsx
import ObjectSprite from "./ObjectSprite.jsx";
import SciFiRoom from "./rooms/SciFiRoom.jsx";
import NinetiesRoom from "./rooms/NinetiesRoom.jsx";

const ROOMS = { scifi: SciFiRoom, nineties: NinetiesRoom };
const BASE_COLOR = {
  scifi: "text-[#7fe3ff] drop-shadow-[0_0_6px_rgba(80,210,255,.9)]",
  nineties: "text-[#fff3df]",
};

export default function RoomScene({ round, highlight }) {
  const Room = ROOMS[round.themeId] || NinetiesRoom;
  const baseColor = BASE_COLOR[round.themeId] || BASE_COLOR.nineties;
  return (
    <Room>
      {round.objects.map((o, i) => (
        <ObjectSprite key={o.id} object={o} index={i} highlight={highlight?.[o.id]} baseColor={baseColor} />
      ))}
    </Room>
  );
}
```

- [ ] **Step 5: Confirm `fadeIn` keyframes still present in `src/index.css`**

Read `src/index.css`; ensure the `@keyframes fadeIn { ... }` block from v1 is still there (it should be untouched). If missing, re-add:
```css
@keyframes fadeIn {
  from { opacity: 0; transform: translate(-50%, -50%) scale(0.6); }
  to   { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}
```

- [ ] **Step 6: Smoke-test both rooms**

Temporarily set `src/App.jsx` to render each room once:
```jsx
import RoomScene from "./components/RoomScene.jsx";
import { buildRound } from "./game/buildRound.js";
import { scifi } from "./themes/scifi.js";
import { nineties } from "./themes/nineties.js";

const a = buildRound(scifi, 7);
const b = buildRound(nineties, 7);

export default function App() {
  return (
    <div className="min-h-screen bg-slate-900 p-6 space-y-6">
      <RoomScene round={a} />
      <RoomScene round={b} />
    </div>
  );
}
```
Run `npm run build` (clean), then start `npm run dev`, open `http://localhost:5173`, confirm both rooms render with recolored line-art objects on surfaces. Stop the server. (App.jsx is fully replaced in Task 9.) **Pause for review.**

---

### Task 6: `Logo` component

**Files:**
- Create: `src/components/Logo.jsx`
- Modify: `src/index.css` (add logo keyframes)

- [ ] **Step 1: Add logo keyframes to `src/index.css`** (append, keep fadeIn):
```css
@keyframes mvPulse { 0%,100% { transform: scale(1) } 50% { transform: scale(1.05) } }
@keyframes mvSpin { to { transform: rotate(360deg) } }
@keyframes mvShimmer { to { background-position: 200% center } }
```

- [ ] **Step 2: Create `Logo.jsx`**

Create `src/components/Logo.jsx`:
```jsx
export default function Logo({ size = 230 }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <div className="absolute inset-0 rounded-full animate-[mvPulse_2.6s_ease-in-out_infinite]"
             style={{ background: "radial-gradient(circle at 50% 45%, #0b2438 0%, #103f5c 42%, #2f9fd0 78%, #7fe3ff 100%)", boxShadow: "0 0 44px rgba(90,210,255,.65), inset 0 0 50px rgba(0,0,0,.65)" }} />
        <div className="absolute inset-0 rounded-full animate-[mvSpin_10s_linear_infinite]"
             style={{ background: "repeating-conic-gradient(from 0deg, transparent 0 16deg, rgba(180,235,255,.16) 16deg 18deg)", mixBlendMode: "screen" }} />
        <div className="absolute inset-[6px] rounded-full" style={{ border: "2px solid rgba(160,230,255,.5)", boxShadow: "0 0 16px rgba(127,227,255,.5) inset" }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-black text-center leading-none"
                style={{ fontSize: size * 0.13, backgroundImage: "linear-gradient(90deg,#cdeeff,#fff,#cdeeff)", backgroundSize: "200% auto", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", animation: "mvShimmer 3s linear infinite", filter: "drop-shadow(0 0 10px rgba(120,210,255,.8))" }}>
            Memory<br/>Verse
          </span>
        </div>
      </div>
      <div className="text-[#5e7fa6] text-xs tracking-[3px] uppercase">Every memory tells a story</div>
    </div>
  );
}
```

- [ ] **Step 3: Verify build**

Run: `npm run build`. Expected: clean. **Pause for review.**

---

### Task 7: `ChooseTheme` component

**Files:**
- Create: `src/components/ChooseTheme.jsx`

- [ ] **Step 1: Create `ChooseTheme`**

Create `src/components/ChooseTheme.jsx`:
```jsx
import SciFiRoom from "./rooms/SciFiRoom.jsx";
import NinetiesRoom from "./rooms/NinetiesRoom.jsx";

export default function ChooseTheme({ onPick }) {
  return (
    <div className="text-center w-full">
      <h2 className="text-2xl font-bold mb-6 text-slate-100">Choose your room</h2>
      <div className="flex flex-col sm:flex-row gap-6 justify-center items-stretch max-w-3xl mx-auto">
        <button onClick={() => onPick("scifi")}
                className="flex-1 rounded-xl overflow-hidden border-2 border-transparent hover:border-cyan-400 transition">
          <div className="h-32 pointer-events-none"><div className="scale-[.45] origin-top-left w-[222%]"><SciFiRoom /></div></div>
          <div className="py-3 bg-slate-800 text-cyan-300 font-bold">Sci-Fi Lab</div>
        </button>
        <button onClick={() => onPick("nineties")}
                className="flex-1 rounded-xl overflow-hidden border-2 border-transparent hover:border-amber-400 transition">
          <div className="h-32 pointer-events-none"><div className="scale-[.45] origin-top-left w-[222%]"><NinetiesRoom /></div></div>
          <div className="py-3 bg-slate-800 text-amber-300 font-bold">90's Living Room</div>
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`. Expected: clean. **Pause for review.**

---

### Task 8: Music controller `music.js` + best-effort CC0 track

**Files:**
- Create: `src/game/music.js`
- Create: `public/audio/.gitkeep`
- Attempt: download a CC0 loop to `public/audio/music-loop.mp3`

- [ ] **Step 1: Attempt to fetch a CC0 music loop**

Create the folder and try to download one small CC0 loop. From `C:\Projects\memoryverse` (Bash):
```bash
mkdir -p public/audio
# Kenney "Music Jingles" / Freesound CC0 are zip-based; try a direct CC0 loop mirror.
curl -L -f -o public/audio/music-loop.mp3 "https://cdn.pixabay.com/download/audio/2022/03/15/audio_8cb749cbb8.mp3" || echo "FETCH_FAILED"
```
If the fetch fails (`FETCH_FAILED` or non-audio), that's acceptable — `music.js` degrades gracefully. Note in the report whether a file was obtained. **Do not block on this.** (Pixabay audio is royalty-free; if unavailable, leave the file absent and the app stays silent for music while ambient still plays.)

- [ ] **Step 2: Create `music.js`**

Create `src/game/music.js`:
```js
// Background music (HTML audio, best-effort file) + synthesized ambient tone (Web Audio).
let musicEl = null;
let musicMuted = false;
let ambientCtx = null;
let ambientNodes = null;

function ensureMusicEl() {
  if (musicEl === null) {
    musicEl = new Audio("/audio/music-loop.mp3");
    musicEl.loop = true;
    musicEl.volume = 0.4;
    musicEl.addEventListener("error", () => { musicEl.dataset && (musicEl.dataset.broken = "1"); });
  }
  return musicEl;
}

function startAmbient() {
  if (musicMuted) return;
  try {
    if (!ambientCtx) ambientCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (ambientNodes) return;
    const osc = ambientCtx.createOscillator();
    const osc2 = ambientCtx.createOscillator();
    const g = ambientCtx.createGain();
    osc.type = "sine"; osc.frequency.value = 70;
    osc2.type = "sine"; osc2.frequency.value = 104;
    g.gain.value = 0.05;
    osc.connect(g); osc2.connect(g); g.connect(ambientCtx.destination);
    osc.start(); osc2.start();
    ambientNodes = { osc, osc2, g };
  } catch { /* ignore */ }
}

function stopAmbient() {
  if (ambientNodes) {
    try { ambientNodes.osc.stop(); ambientNodes.osc2.stop(); } catch {}
    ambientNodes = null;
  }
}

export const music = {
  playMusic() {
    stopAmbient();
    if (musicMuted) return;
    const el = ensureMusicEl();
    el.play().catch(() => { /* autoplay blocked or no file */ });
  },
  duckToAmbient() {
    if (musicEl) { try { musicEl.pause(); } catch {} }
    startAmbient();
  },
  stopAll() {
    if (musicEl) { try { musicEl.pause(); } catch {} }
    stopAmbient();
  },
  isMuted: () => musicMuted,
  setMuted(m) {
    musicMuted = m;
    try { localStorage.setItem("mv_music_muted", m ? "1" : "0"); } catch {}
    if (m) this.stopAll();
  },
  loadMuted() {
    try { musicMuted = localStorage.getItem("mv_music_muted") === "1"; } catch {}
    return musicMuted;
  },
};
```

- [ ] **Step 3: Verify build**

Run: `npm run build`. Expected: clean. **Pause for review.**

---

### Task 9: `Results` reveal SFX

**Files:**
- Modify: `src/components/Results.jsx`

- [ ] **Step 1: Add staggered reveal SFX**

In `src/components/Results.jsx`, add an effect that fires `sfx.success()` / `sfx.miss()` per object, staggered to match the 60ms/object fade-in. Add near the top imports:
```jsx
import { useEffect } from "react";
import { sfx } from "../game/sfx.js";
```
Then inside `Results`, after `highlight` is built, add:
```jsx
  useEffect(() => {
    const timers = round.objects.map((o, i) =>
      setTimeout(() => {
        if (highlight[o.id] === "correct") sfx.success();
        else sfx.miss();
      }, 400 + i * 120)
    );
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
```

- [ ] **Step 2: Verify build + tests**

Run: `npm run build` (clean) and `npm test` (all green). **Pause for review.**

---

### Task 10: Wire everything in `App.jsx` + favicon + credits

**Files:**
- Modify: `src/App.jsx` (full replace)
- Modify: `index.html` (favicon + title)
- Modify: `README.md` (credits)

- [ ] **Step 1: Replace `App.jsx`**

Replace `src/App.jsx`:
```jsx
import { useReducer, useState, useEffect } from "react";
import { gameReducer, initialState } from "./game/reducer.js";
import { buildRound } from "./game/buildRound.js";
import { scoreRound } from "./game/score.js";
import { sfx } from "./game/sfx.js";
import { music } from "./game/music.js";
import { nineties } from "./themes/nineties.js";
import { scifi } from "./themes/scifi.js";
import Logo from "./components/Logo.jsx";
import ChooseTheme from "./components/ChooseTheme.jsx";
import RoomScene from "./components/RoomScene.jsx";
import Timer from "./components/Timer.jsx";
import RecallTypeInput from "./components/RecallTypeInput.jsx";
import RecallSelectInput from "./components/RecallSelectInput.jsx";
import Results from "./components/Results.jsx";

const THEMES = { scifi, nineties };
const OBJECT_COUNT = 7;
const OBSERVE_SECONDS = 30;

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [recallMode, setRecallMode] = useState(null);
  const [sfxMuted, setSfxMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);

  useEffect(() => {
    setSfxMuted(sfx.loadMuted());
    setMusicMuted(music.loadMuted());
  }, []);

  // Music follows the phase.
  useEffect(() => {
    if (state.phase === "start" || state.phase === "choose-theme" || state.phase === "results") music.playMusic();
    else music.duckToAmbient();
  }, [state.phase]);

  const theme = state.themeId ? THEMES[state.themeId] : null;

  function begin() { sfx.start(); music.playMusic(); dispatch({ type: "BEGIN" }); }
  function pickTheme(themeId) {
    const round = buildRound(THEMES[themeId], OBJECT_COUNT);
    dispatch({ type: "CHOOSE_THEME", round, themeId });
  }
  function endObserve() { setRecallMode(null); dispatch({ type: "END_OBSERVE" }); }
  function submitRecall(guesses, mode) {
    const result = scoreRound(state.round.objects, guesses, mode);
    dispatch({ type: "SUBMIT_RECALL", result });
  }
  function reset() { dispatch({ type: "RESET" }); }

  function toggleSfx() { const n = !sfxMuted; sfx.setMuted(n); setSfxMuted(n); }
  function toggleMusic() { const n = !musicMuted; music.setMuted(n); setMusicMuted(n); if (!n) music.playMusic(); }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="fixed top-4 right-4 flex gap-3 text-2xl">
        <button onClick={toggleMusic} title={musicMuted ? "Music on" : "Music off"}>{musicMuted ? "🎵̶" : "🎵"}</button>
        <button onClick={toggleSfx} title={sfxMuted ? "Sound on" : "Sound off"}>{sfxMuted ? "🔇" : "🔊"}</button>
      </div>

      {state.phase === "start" && (
        <div className="text-center">
          <Logo />
          <button onClick={begin} className="mt-8 px-10 py-4 rounded-xl bg-emerald-500 text-lg font-bold">Begin</button>
        </div>
      )}

      {state.phase === "choose-theme" && <ChooseTheme onPick={pickTheme} />}

      {state.phase === "observe" && (
        <div className="w-full">
          <Timer seconds={OBSERVE_SECONDS} onComplete={endObserve} onTick={(r) => r <= 5 && r > 0 && sfx.tick()} />
          <RoomScene round={state.round} />
          <div className="text-center mt-4">
            <button onClick={endObserve} className="px-6 py-2 rounded-lg bg-slate-700">I'm ready →</button>
          </div>
        </div>
      )}

      {state.phase === "recall" && recallMode === null && (
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-6">How do you want to recall?</h2>
          <div className="flex gap-4">
            <button onClick={() => setRecallMode("type")} className="px-8 py-4 rounded-xl bg-indigo-500 font-bold">⌨️ Type them</button>
            <button onClick={() => setRecallMode("select")} className="px-8 py-4 rounded-xl bg-purple-500 font-bold">👆 Select them</button>
          </div>
        </div>
      )}
      {state.phase === "recall" && recallMode === "type" && <RecallTypeInput onSubmit={submitRecall} />}
      {state.phase === "recall" && recallMode === "select" && (
        <RecallSelectInput round={state.round} theme={theme} onSubmit={submitRecall} />
      )}

      {state.phase === "results" && (
        <Results round={state.round} result={state.result} onPlayAgain={reset} />
      )}

      <footer className="fixed bottom-2 text-[10px] text-slate-600">MemoryVerse · line-art & rooms in CSS/SVG</footer>
    </div>
  );
}
```

- [ ] **Step 2: Confirm `RecallSelectInput` shows icons, not emoji**

Open `src/components/RecallSelectInput.jsx`. Its pool tiles currently render `p.emoji`. Replace the emoji span with the object label only (decoys have no icon), OR render `<Icon id={p.icon}>` for real objects and a "?" for decoys. Minimal change: replace the `<div className="text-2xl">{p.emoji}</div>` line with nothing (label-only tiles), and in the pool builder drop `emoji`, keep `id` + `label`. Confirm it still submits selected ids. Run `npm run build` to confirm.

- [ ] **Step 3: Favicon + title**

In `index.html`: set `<title>MemoryVerse</title>` and replace the favicon link with an inline SVG data-URI of a small cyan orb:
```html
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='42' fill='%237fe3ff'/%3E%3Ccircle cx='50' cy='50' r='42' fill='none' stroke='%23cdeeff' stroke-width='4'/%3E%3C/svg%3E" />
```

- [ ] **Step 4: Credits in README**

Append to `README.md`:
```md
## Credits
- Object icons: hand-authored line-art (CSS/SVG), MIT — swap-in compatible with game-icons.net (CC BY 3.0) if richer art is desired.
- Background music (if present in public/audio): royalty-free CC0.
```

- [ ] **Step 5: Full verification**

Run `npm test` (all green) and `npm run build` (clean). Then `npm run dev` and play through:
1. START shows the animated orb logo + Begin; music attempts to play.
2. Begin → **Choose your room** with two live room previews.
3. Pick **Sci-Fi** → observe a dark neon room with cyan line-art objects on surfaces; music ducks to ambient hum; timer ticks last 5s.
4. I'm ready → Type a couple real objects + a wrong one → results: green/red glowing icons, per-object reveal chimes/thuds, count-up score, wrong list; music returns.
5. Play again → pick **90's** → warm room, cream line-art objects → Select mode (tiles show labels, no emoji) → results.
6. Both 🎵 and 🔊 toggles mute independently and persist after refresh.

**Pause for final review.**

---

## PLAN REVISION (theme-on-home, nostalgia, per-theme music)

These supersede the tasks above where noted. Tasks 1 (icons), 2 (buildRound), 4 (themes), 9 (Results reveal SFX) stand unchanged.

**R1 — Reducer (supersedes Task 3):** No `choose-theme` phase. Theme is local UI state on the home screen. Actions: `START_GAME {round, themeId}` → observe; `END_OBSERVE`; `SUBMIT_RECALL {result}`; `RESET`. State `{ phase, round, result, themeId }`, phases `start → observe → recall → results`. Tests updated to match.

**R2 — FX layer components (new):** `src/components/fx/Starfield.jsx` (sci-fi falling + shooting stars), `Dust.jsx` (90's floating motes), `NinetiesFX.jsx` (Memphis pattern + zigzag + CRT scanlines + vignette + VHS tracking-line roll + lava lamp). Pure presentational; used by both the home hero and the rooms. Keyframes added to `index.css`.

**R3 — Rooms (supersedes Task 5 additions):** `SciFiRoom` includes `<Starfield/>`; `NinetiesRoom` includes `<NinetiesFX/>` (scanlines/Memphis/lava) layered behind objects. Objects + `<Icon>` as before.

**R4 — Themed Logo (supersedes Task 6):** `Logo` takes a `theme` prop ('scifi'|'nineties') and switches orb palette (cyan vs amber) and glow.

**R5 — Home (supersedes Task 7 ChooseTheme):** `src/components/Home.jsx` — theme toggle (Sci-Fi / 90's, default scifi), themed `<Logo theme>`, themed background + FX (Starfield for scifi, Dust + NinetiesFX for 90's), tagline ("Every memory tells a story" / "★ BE KIND, REWIND ★"), and the **Begin** button. Picking a theme updates local state and calls `onThemeChange(theme)` so App can swap music. Begin calls `onBegin(theme)`.

**R6 — music.js (supersedes Task 8):** Per-theme tracks + per-theme synth ambient.
- Files (best-effort fetch, graceful fallback): `public/audio/scifi-loop.mp3`, `public/audio/nineties-loop.mp3`.
- API: `setTheme(themeId)` (selects which loop), `playMusic()`, `duckToAmbient(themeId)` (scifi=space hum ~70Hz; 90's=TV-static noise buffer), `stopAll()`, `setMuted/loadMuted` (persist `mv_music_muted`).
- Starts on first user gesture (home theme toggle or Begin); attempts autoplay but tolerates block.
- TV-static ambient = a looping `AudioBufferSourceNode` of low-gain white noise through a lowpass; space hum = two detuned sine oscillators (as in Task 8).

**R7 — SFX additions (sfx.js):** add `crtClick()` (short square blip) and `dialup()` (a few quick FM-ish beeps + noise burst, ~1.2s) for the 90's easter egg. Existing tick/success/miss/start/results unchanged.

**R8 — App (supersedes Task 10):** Phases: `start` renders `<Home onThemeChange onBegin>`; on theme change call `music.setTheme(t)` + `music.playMusic()` (and `sfx.dialup()` once if t==='nineties' and not muted — the easter egg); `onBegin(theme)` builds the round and dispatches `START_GAME`. On entering `observe`: `music.duckToAmbient(themeId)` and, for 90's, `sfx.crtClick()`. On `results`: `music.setTheme(themeId); music.playMusic()`. Two mute toggles. "Please Stand By" shown briefly (300ms) on observe entry for 90's only.

**Build approach:** Because these are CSS/animation-dense and were prototyped in the brainstorm mockups, the controller authors the presentational files directly; the TDD logic (buildRound R-already-done, reducer R1) is dispatched to subagents; final verification is a Playwright playthrough of BOTH themes with screenshots + audio-node instrumentation.

## Self-Review notes

- **Spec coverage:** new flow + choose-theme (Tasks 3, 7, 10) ✓; no-emoji SVG icons recolorable (Tasks 1, 5) ✓; two CSS rooms (Task 5) ✓; bigger objects on slots / structured-random (Tasks 2, 4, 5) ✓; smart music + ambient + reveal SFX + toggles (Tasks 8, 9, 10) ✓; animated logo + favicon (Tasks 6, 10) ✓; score.js untouched ✓; tests for buildRound + reducer ✓; easy run preserved ✓.
- **Type consistency:** `buildRound(theme, count, rng?)` → `{themeId, objects:[{...,x,y,slotIndex}]}`; reducer actions `BEGIN | CHOOSE_THEME{round,themeId} | END_OBSERVE | SUBMIT_RECALL{result} | RESET`; `RoomScene` keys rooms by `round.themeId`; `Icon` keyed by `object.icon` into `ICONS`. Consistent across tasks.
- **No git** per environment; commits omitted, review pauses instead.
- **Risk flagged:** the CC0 music fetch (Task 8) may fail; handled by graceful silent fallback + ambient synth.
```
