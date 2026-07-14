# MemoryVerse MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a frontend-only "Classic Memory Room" web game where a player observes a randomly-arranged 90's room, recalls the objects (by typing or selecting), and gets a scored, color-highlighted result — with sound and animation.

**Architecture:** A single Vite + React + Tailwind SPA. One screen swaps between four phases (START → OBSERVE → RECALL → RESULTS) driven by a `useReducer` state machine. Rooms are plain-data themes; a pure `buildRound` function randomizes object placement; a pure `score` module grades recall. Sound is synthesized via the Web Audio API (zero asset files).

**Tech Stack:** Vite, React 18, Tailwind CSS, Vitest, Web Audio API.

**Note on environment:** This is a Windows machine; the project is NOT a git repo and the user chose to skip git. Therefore **omit the `git commit` step** in every task — instead, after each task's tests pass, pause for review. All commands below use npm and run from the project root `C:\Projects\memoryverse`.

---

## File Structure

```
memoryverse/
  index.html
  package.json
  vite.config.js
  tailwind.config.js
  postcss.config.js
  src/
    main.jsx
    index.css
    App.jsx
    game/
      reducer.js          # phase state machine (pure)
      buildRound.js       # pure round builder (shuffle + jitter placement)
      score.js            # pure scoring (type + select modes)
      sfx.js              # Web Audio effects + mute state
    themes/
      nineties.js         # the one shipped theme (plain data)
    components/
      RoomScene.jsx       # room frame + positioned sprites (reused in OBSERVE & RESULTS)
      ObjectSprite.jsx    # one emoji object at x/y with optional highlight
      Timer.jsx           # countdown bar, fires onComplete
      RecallTypeInput.jsx # type-a-name list builder
      RecallSelectInput.jsx # tap-from-grid (objects + decoys)
      Results.jsx         # score summary + highlighted RoomScene
    test/
      score.test.js
      buildRound.test.js
      reducer.test.js
```

**Build order rationale:** scaffold first, then the three pure modules (TDD'd, no UI needed), then theme data, then presentational components, then wire it all in `App`, then sound/animation polish.

---

### Task 1: Project scaffold

**Files:**
- Create: `memoryverse/package.json`
- Create: `memoryverse/vite.config.js`
- Create: `memoryverse/index.html`
- Create: `memoryverse/src/main.jsx`
- Create: `memoryverse/src/App.jsx`
- Create: `memoryverse/src/index.css`
- Create: `memoryverse/tailwind.config.js`
- Create: `memoryverse/postcss.config.js`

- [ ] **Step 1: Scaffold a Vite React app**

Run from `C:\Projects`:
```bash
npm create vite@latest memoryverse -- --template react
```
Expected: creates `memoryverse/` with a starter React app (`package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`).

- [ ] **Step 2: Install dependencies including Tailwind and Vitest**

Run from `C:\Projects\memoryverse`:
```bash
npm install
npm install -D tailwindcss@3 postcss autoprefixer vitest jsdom
npx tailwindcss init -p
```
Expected: `node_modules/` populated; `tailwind.config.js` and `postcss.config.js` created.

- [ ] **Step 3: Configure Tailwind content paths**

Replace `memoryverse/tailwind.config.js` with:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {} },
  plugins: [],
};
```

- [ ] **Step 4: Set up Tailwind CSS entry**

Replace `memoryverse/src/index.css` with:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 5: Add the Vitest config to vite.config.js**

Replace `memoryverse/vite.config.js` with:
```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
  },
});
```

- [ ] **Step 6: Add a test script to package.json**

In `memoryverse/package.json`, add `"test": "vitest run"` to the `"scripts"` object (alongside the existing `dev`, `build`, `preview`).

- [ ] **Step 7: Replace App.jsx with a minimal placeholder**

Replace `memoryverse/src/App.jsx` with:
```jsx
export default function App() {
  return <h1 className="text-3xl font-bold p-8">MemoryVerse</h1>;
}
```

- [ ] **Step 8: Ensure main.jsx imports the CSS**

Confirm `memoryverse/src/main.jsx` imports `./index.css`. If not, add `import "./index.css";` near the top.

- [ ] **Step 9: Verify dev server runs**

Run from `C:\Projects\memoryverse`:
```bash
npm run dev
```
Expected: server starts at `http://localhost:5173`; browser shows a bold "MemoryVerse" heading with Tailwind styling applied. Stop the server (Ctrl+C) after confirming.

- [ ] **Step 10: Verify the test runner works**

Run:
```bash
npm test
```
Expected: Vitest runs and reports "No test files found" (or similar) without crashing. **Pause for review.**

---

### Task 2: Scoring module (`score.js`) — TDD

**Files:**
- Create: `memoryverse/src/game/score.js`
- Test: `memoryverse/src/test/score.test.js`

The scoring function grades a set of guesses against the round's objects, for either `"select"` or `"type"` mode.

`roundObjects` is an array of objects shaped like `{ id, label, synonyms? }`. In **select** mode, `guesses` is an array of object `id`s. In **type** mode, `guesses` is an array of raw strings the player typed.

- [ ] **Step 1: Write failing tests for select mode**

Create `memoryverse/src/test/score.test.js`:
```js
import { describe, it, expect } from "vitest";
import { scoreRound } from "../game/score.js";

const objs = [
  { id: "chair", label: "Chair" },
  { id: "clock", label: "Clock" },
  { id: "key", label: "Key" },
];

describe("scoreRound — select mode", () => {
  it("marks selected ids as correct and unselected as missed", () => {
    const r = scoreRound(objs, ["chair", "key"], "select");
    expect(r.correct).toEqual(["chair", "key"]);
    expect(r.missed).toEqual(["clock"]);
    expect(r.wrong).toEqual([]);
  });

  it("counts an id not in the room as wrong", () => {
    const r = scoreRound(objs, ["chair", "umbrella"], "select");
    expect(r.correct).toEqual(["chair"]);
    expect(r.wrong).toEqual(["umbrella"]);
    expect(r.missed).toEqual(["clock", "key"]);
  });

  it("computes accuracy as correct over total objects", () => {
    const r = scoreRound(objs, ["chair", "key"], "select");
    expect(r.accuracy).toBe(67); // 2/3 rounded
  });

  it("scores correct*10 minus 2 per wrong, floored at 0", () => {
    const r = scoreRound(objs, ["chair", "umbrella", "sofa"], "select");
    expect(r.score).toBe(6); // 1*10 - 2*2 = 6
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — `scoreRound` is not defined / module not found.

- [ ] **Step 3: Implement select-mode scoring**

Create `memoryverse/src/game/score.js`:
```js
const WRONG_PENALTY = 2;
const CORRECT_POINTS = 10;

export function scoreRound(roundObjects, guesses, mode) {
  const ids = roundObjects.map((o) => o.id);
  let correct = [];
  let wrong = [];

  if (mode === "select") {
    const seen = new Set();
    for (const g of guesses) {
      if (seen.has(g)) continue;
      seen.add(g);
      if (ids.includes(g)) correct.push(g);
      else wrong.push(g);
    }
  } else {
    ({ correct, wrong } = matchTyped(roundObjects, guesses));
  }

  const missed = ids.filter((id) => !correct.includes(id));
  const accuracy = Math.round((correct.length / ids.length) * 100);
  const score = Math.max(0, correct.length * CORRECT_POINTS - wrong.length * WRONG_PENALTY);

  return { correct, missed, wrong, accuracy, score };
}

function matchTyped() {
  // implemented in Task 2 Step 6
  return { correct: [], wrong: [] };
}
```

- [ ] **Step 4: Run to verify select-mode tests pass**

Run: `npm test`
Expected: the four select-mode tests PASS.

- [ ] **Step 5: Write failing tests for type mode**

Append to `memoryverse/src/test/score.test.js`:
```js
const typed = [
  { id: "sofa", label: "Sofa", synonyms: ["couch"] },
  { id: "books", label: "Books" },
  { id: "key", label: "Key" },
];

describe("scoreRound — type mode", () => {
  it("matches case-insensitively and trims whitespace", () => {
    const r = scoreRound(typed, ["  KEY ", "Books"], "type");
    expect(r.correct.sort()).toEqual(["books", "key"]);
  });

  it("matches a trailing plural s (book -> books)", () => {
    const r = scoreRound(typed, ["book"], "type");
    expect(r.correct).toEqual(["books"]);
  });

  it("matches a synonym (couch -> sofa)", () => {
    const r = scoreRound(typed, ["couch"], "type");
    expect(r.correct).toEqual(["sofa"]);
  });

  it("treats an unknown word as wrong and keeps the raw text", () => {
    const r = scoreRound(typed, ["lamp"], "type");
    expect(r.wrong).toEqual(["lamp"]);
    expect(r.correct).toEqual([]);
  });

  it("counts duplicate guesses for the same object only once", () => {
    const r = scoreRound(typed, ["key", "key"], "type");
    expect(r.correct).toEqual(["key"]);
    expect(r.score).toBe(10);
  });

  it("ignores empty/whitespace-only guesses", () => {
    const r = scoreRound(typed, ["", "   ", "key"], "type");
    expect(r.correct).toEqual(["key"]);
    expect(r.wrong).toEqual([]);
  });
});
```

- [ ] **Step 6: Run to verify the type-mode tests fail**

Run: `npm test`
Expected: the type-mode tests FAIL (matchTyped is a stub returning empties).

- [ ] **Step 7: Implement `matchTyped`**

In `memoryverse/src/game/score.js`, replace the stub `matchTyped` with:
```js
function normalize(s) {
  return s.trim().toLowerCase();
}

function singularize(s) {
  return s.endsWith("s") ? s.slice(0, -1) : s;
}

function matchTyped(roundObjects, guesses) {
  // Build a lookup from every accepted spelling -> object id.
  const lookup = new Map();
  for (const o of roundObjects) {
    const forms = [o.id, o.label, ...(o.synonyms || [])];
    for (const f of forms) {
      const n = normalize(f);
      lookup.set(n, o.id);
      lookup.set(singularize(n), o.id);
    }
  }

  const correctSet = new Set();
  const wrong = [];
  for (const raw of guesses) {
    const n = normalize(raw);
    if (n === "") continue;
    const id = lookup.get(n) ?? lookup.get(singularize(n));
    if (id) correctSet.add(id);
    else wrong.push(raw);
  }
  return { correct: [...correctSet], wrong };
}
```

- [ ] **Step 8: Run to verify all scoring tests pass**

Run: `npm test`
Expected: all select-mode and type-mode tests PASS. **Pause for review.**

---

### Task 3: Round builder (`buildRound.js`) — TDD

**Files:**
- Create: `memoryverse/src/game/buildRound.js`
- Test: `memoryverse/src/test/buildRound.test.js`

`buildRound(theme, count)` picks `count` objects from the theme and assigns each an `x`/`y` percentage within bounds. To keep it testable and deterministic, it accepts an optional `rng` (defaults to `Math.random`).

- [ ] **Step 1: Write failing tests**

Create `memoryverse/src/test/buildRound.test.js`:
```js
import { describe, it, expect } from "vitest";
import { buildRound } from "../game/buildRound.js";

const theme = {
  id: "t",
  name: "T",
  objects: [
    { id: "a", label: "A", emoji: "🅰️", zone: "floor" },
    { id: "b", label: "B", emoji: "🅱️", zone: "wall" },
    { id: "c", label: "C", emoji: "🇨", zone: "shelf" },
    { id: "d", label: "D", emoji: "🇩", zone: "floor" },
  ],
};

// deterministic rng: cycles through fixed values
function fakeRng(values) {
  let i = 0;
  return () => values[i++ % values.length];
}

describe("buildRound", () => {
  it("returns exactly `count` objects", () => {
    const round = buildRound(theme, 2, fakeRng([0.1, 0.5, 0.9]));
    expect(round.objects).toHaveLength(2);
  });

  it("never repeats an object", () => {
    const round = buildRound(theme, 4, fakeRng([0.2, 0.7]));
    const ids = round.objects.map((o) => o.id);
    expect(new Set(ids).size).toBe(4);
  });

  it("assigns x and y within 0-100 bounds", () => {
    const round = buildRound(theme, 4, fakeRng([0, 0.999, 0.5, 0.5]));
    for (const o of round.objects) {
      expect(o.x).toBeGreaterThanOrEqual(0);
      expect(o.x).toBeLessThanOrEqual(100);
      expect(o.y).toBeGreaterThanOrEqual(0);
      expect(o.y).toBeLessThanOrEqual(100);
    }
  });

  it("carries through the theme id", () => {
    const round = buildRound(theme, 1, fakeRng([0.3]));
    expect(round.themeId).toBe("t");
  });

  it("clamps count to the number of available objects", () => {
    const round = buildRound(theme, 99, fakeRng([0.4]));
    expect(round.objects).toHaveLength(4);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — `buildRound` not defined.

- [ ] **Step 3: Implement `buildRound`**

Create `memoryverse/src/game/buildRound.js`:
```js
// Vertical bands per zone, as [minY, maxY] percentages within the room frame.
const ZONES = {
  wall: [8, 35],
  shelf: [35, 60],
  floor: [60, 90],
};
const X_MIN = 6;
const X_MAX = 90;

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function jitter(min, max, rng) {
  return Math.round(min + rng() * (max - min));
}

export function buildRound(theme, count, rng = Math.random) {
  const n = Math.min(count, theme.objects.length);
  const picked = shuffle(theme.objects, rng).slice(0, n);

  const objects = picked.map((o) => {
    const band = ZONES[o.zone] ?? ZONES.floor;
    return {
      ...o,
      x: jitter(X_MIN, X_MAX, rng),
      y: jitter(band[0], band[1], rng),
    };
  });

  return { themeId: theme.id, objects };
}
```

- [ ] **Step 4: Run to verify all tests pass**

Run: `npm test`
Expected: all `buildRound` tests PASS. **Pause for review.**

---

### Task 4: Phase reducer (`reducer.js`) — TDD

**Files:**
- Create: `memoryverse/src/game/reducer.js`
- Test: `memoryverse/src/test/reducer.test.js`

The reducer holds `{ phase, round, result }` and transitions on four actions.

- [ ] **Step 1: Write failing tests**

Create `memoryverse/src/test/reducer.test.js`:
```js
import { describe, it, expect } from "vitest";
import { gameReducer, initialState } from "../game/reducer.js";

const fakeRound = { themeId: "t", objects: [{ id: "a", x: 10, y: 10 }] };
const fakeResult = { correct: ["a"], missed: [], wrong: [], accuracy: 100, score: 10 };

describe("gameReducer", () => {
  it("starts in the start phase with no round", () => {
    expect(initialState.phase).toBe("start");
    expect(initialState.round).toBeNull();
  });

  it("START_ROUND moves to observe and stores the round", () => {
    const s = gameReducer(initialState, { type: "START_ROUND", round: fakeRound });
    expect(s.phase).toBe("observe");
    expect(s.round).toBe(fakeRound);
    expect(s.result).toBeNull();
  });

  it("END_OBSERVE moves from observe to recall", () => {
    const observing = { phase: "observe", round: fakeRound, result: null };
    const s = gameReducer(observing, { type: "END_OBSERVE" });
    expect(s.phase).toBe("recall");
  });

  it("SUBMIT_RECALL moves to results and stores the result", () => {
    const recalling = { phase: "recall", round: fakeRound, result: null };
    const s = gameReducer(recalling, { type: "SUBMIT_RECALL", result: fakeResult });
    expect(s.phase).toBe("results");
    expect(s.result).toBe(fakeResult);
  });

  it("RESET returns to the start phase and clears round/result", () => {
    const done = { phase: "results", round: fakeRound, result: fakeResult };
    const s = gameReducer(done, { type: "RESET" });
    expect(s).toEqual(initialState);
  });

  it("ignores unknown actions", () => {
    const s = gameReducer(initialState, { type: "NOPE" });
    expect(s).toBe(initialState);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — `gameReducer` / `initialState` not defined.

- [ ] **Step 3: Implement the reducer**

Create `memoryverse/src/game/reducer.js`:
```js
export const initialState = { phase: "start", round: null, result: null };

export function gameReducer(state, action) {
  switch (action.type) {
    case "START_ROUND":
      return { phase: "observe", round: action.round, result: null };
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

- [ ] **Step 4: Run to verify all tests pass**

Run: `npm test`
Expected: all reducer tests PASS. **Pause for review.**

---

### Task 5: The 90's theme data

**Files:**
- Create: `memoryverse/src/themes/nineties.js`

- [ ] **Step 1: Create the theme**

Create `memoryverse/src/themes/nineties.js`:
```js
// The one shipped theme. Pure data — adding a second theme = another file like this.
export const nineties = {
  id: "nineties",
  name: "90's Living Room",
  objects: [
    { id: "tv",        label: "TV",          emoji: "📺", category: "decor",     zone: "shelf", synonyms: ["television"] },
    { id: "vcr",       label: "VCR",         emoji: "📼", category: "decor",     zone: "shelf", synonyms: ["vhs", "tape"] },
    { id: "telephone", label: "Telephone",   emoji: "☎️", category: "decor",     zone: "shelf", synonyms: ["phone"] },
    { id: "lamp",      label: "Lamp",        emoji: "💡", category: "decor",     zone: "shelf" },
    { id: "clock",     label: "Clock",       emoji: "🕰️", category: "decor",     zone: "wall" },
    { id: "painting",  label: "Painting",    emoji: "🖼️", category: "decor",     zone: "wall",  synonyms: ["picture", "frame"] },
    { id: "window",    label: "Window",      emoji: "🪟", category: "decor",     zone: "wall" },
    { id: "sofa",      label: "Sofa",        emoji: "🛋️", category: "furniture", zone: "floor", synonyms: ["couch"] },
    { id: "chair",     label: "Chair",       emoji: "🪑", category: "furniture", zone: "floor" },
    { id: "rug",       label: "Rug",         emoji: "🟫", category: "furniture", zone: "floor", synonyms: ["carpet"] },
    { id: "plant",     label: "Plant",       emoji: "🪴", category: "decor",     zone: "floor" },
    { id: "books",     label: "Books",       emoji: "📚", category: "educational", zone: "shelf", synonyms: ["book"] },
    { id: "radio",     label: "Radio",       emoji: "📻", category: "decor",     zone: "shelf" },
    { id: "guitar",    label: "Guitar",      emoji: "🎸", category: "decor",     zone: "floor" },
    { id: "cassette",  label: "Cassette",    emoji: "🎵", category: "decor",     zone: "shelf", synonyms: ["walkman"] },
  ],
  // Plausible items NOT in the room — mixed into Select mode.
  decoys: ["umbrella", "laptop", "microwave", "skateboard", "trophy", "candle"],
};
```

- [ ] **Step 2: Verify it imports cleanly**

Run: `npm test`
Expected: still green (no tests reference it yet; this just confirms no syntax error breaks the suite). **Pause for review.**

---

### Task 6: `ObjectSprite` and `RoomScene` components

**Files:**
- Create: `memoryverse/src/components/ObjectSprite.jsx`
- Create: `memoryverse/src/components/RoomScene.jsx`

`RoomScene` draws a room frame and positions sprites. A `highlight` prop maps `objectId -> "correct" | "missed"`; when present, each sprite shows a colored ring (used in RESULTS). When absent (OBSERVE), sprites render plain with a fade-in.

- [ ] **Step 1: Create `ObjectSprite`**

Create `memoryverse/src/components/ObjectSprite.jsx`:
```jsx
const RING = {
  correct: "ring-4 ring-green-400",
  missed: "ring-4 ring-red-400",
};

export default function ObjectSprite({ object, highlight, index = 0 }) {
  const ringClass = highlight ? RING[highlight] ?? "" : "";
  return (
    <div
      className={`absolute flex flex-col items-center -translate-x-1/2 -translate-y-1/2
                  transition-all duration-500 animate-[fadeIn_0.4s_ease-out_forwards] ${ringClass} rounded-full`}
      style={{ left: `${object.x}%`, top: `${object.y}%`, animationDelay: `${index * 60}ms`, opacity: 0 }}
      title={object.label}
    >
      <span className="text-4xl md:text-5xl select-none">{object.emoji}</span>
      {highlight && (
        <span className="mt-1 text-xs font-semibold text-white bg-black/50 px-1.5 py-0.5 rounded">
          {object.label}
        </span>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Add the fadeIn keyframes to index.css**

Append to `memoryverse/src/index.css`:
```css
@keyframes fadeIn {
  from { opacity: 0; transform: translate(-50%, -50%) scale(0.6); }
  to   { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}
```

- [ ] **Step 3: Create `RoomScene`**

Create `memoryverse/src/components/RoomScene.jsx`:
```jsx
import ObjectSprite from "./ObjectSprite.jsx";

export default function RoomScene({ round, highlight }) {
  return (
    <div className="relative w-full max-w-3xl mx-auto aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl
                    bg-gradient-to-b from-amber-100 via-amber-50 to-amber-200 border-8 border-amber-900/40">
      {/* wall / floor divider */}
      <div className="absolute inset-x-0 top-[58%] h-[1px] bg-amber-900/20" />
      {round.objects.map((o, i) => (
        <ObjectSprite key={o.id} object={o} index={i} highlight={highlight?.[o.id]} />
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Smoke-test in the browser via App**

Temporarily replace `memoryverse/src/App.jsx` with:
```jsx
import RoomScene from "./components/RoomScene.jsx";
import { buildRound } from "./game/buildRound.js";
import { nineties } from "./themes/nineties.js";

const round = buildRound(nineties, 8);

export default function App() {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <RoomScene round={round} />
    </div>
  );
}
```
Run: `npm run dev` and open `http://localhost:5173`.
Expected: a room frame with 8 emoji objects scattered in plausible positions, each fading in. Stop the server. **Pause for review.**

---

### Task 7: `Timer` component

**Files:**
- Create: `memoryverse/src/components/Timer.jsx`

A countdown that shows a shrinking bar and seconds remaining, then calls `onComplete`.

- [ ] **Step 1: Create `Timer`**

Create `memoryverse/src/components/Timer.jsx`:
```jsx
import { useEffect, useState } from "react";

export default function Timer({ seconds, onComplete, onTick }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) {
      onComplete();
      return;
    }
    const id = setTimeout(() => {
      setRemaining((r) => r - 1);
      if (onTick) onTick(remaining - 1);
    }, 1000);
    return () => clearTimeout(id);
  }, [remaining, onComplete, onTick]);

  const pct = Math.max(0, (remaining / seconds) * 100);
  return (
    <div className="w-full max-w-3xl mx-auto mb-4">
      <div className="flex justify-between text-slate-200 text-sm mb-1">
        <span>Memorize the room</span>
        <span className="font-mono">{remaining}s</span>
      </div>
      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-400 transition-all duration-1000 ease-linear"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify the suite still passes**

Run: `npm test`
Expected: still green (no new tests; confirms no import breakage). **Pause for review.**

---

### Task 8: Recall input components

**Files:**
- Create: `memoryverse/src/components/RecallTypeInput.jsx`
- Create: `memoryverse/src/components/RecallSelectInput.jsx`

Both collect guesses and call `onSubmit(guesses, mode)`.

- [ ] **Step 1: Create `RecallTypeInput`**

Create `memoryverse/src/components/RecallTypeInput.jsx`:
```jsx
import { useState } from "react";

export default function RecallTypeInput({ onSubmit }) {
  const [text, setText] = useState("");
  const [guesses, setGuesses] = useState([]);

  function add() {
    const t = text.trim();
    if (!t) return;
    setGuesses((g) => [...g, t]);
    setText("");
  }

  return (
    <div className="w-full max-w-md mx-auto text-slate-100">
      <h2 className="text-2xl font-bold mb-4 text-center">What do you remember?</h2>
      <div className="flex gap-2">
        <input
          className="flex-1 rounded-lg px-3 py-2 text-slate-900"
          placeholder="type an object…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          autoFocus
        />
        <button className="px-4 py-2 rounded-lg bg-emerald-500 font-semibold" onClick={add}>
          Add
        </button>
      </div>
      <ul className="mt-4 space-y-1">
        {guesses.map((g, i) => (
          <li key={i} className="bg-slate-700 rounded px-3 py-1">✓ {g}</li>
        ))}
      </ul>
      <button
        className="mt-6 w-full py-3 rounded-lg bg-indigo-500 font-bold disabled:opacity-40"
        disabled={guesses.length === 0}
        onClick={() => onSubmit(guesses, "type")}
      >
        Submit {guesses.length} object{guesses.length === 1 ? "" : "s"}
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Create `RecallSelectInput`**

Create `memoryverse/src/components/RecallSelectInput.jsx`:
```jsx
import { useMemo, useState } from "react";

// Deterministic-ish shuffle is unnecessary here; order only affects display.
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function RecallSelectInput({ round, theme, onSubmit }) {
  // Pool = the real objects in this round + decoys, by id/label.
  const pool = useMemo(() => {
    const real = round.objects.map((o) => ({ id: o.id, label: o.label, emoji: o.emoji }));
    const decoyObjs = (theme.decoys || []).map((d) => ({
      id: d,
      label: d.charAt(0).toUpperCase() + d.slice(1),
      emoji: "❓",
    }));
    return shuffle([...real, ...decoyObjs]);
  }, [round, theme]);

  const [selected, setSelected] = useState(() => new Set());

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="w-full max-w-2xl mx-auto text-slate-100">
      <h2 className="text-2xl font-bold mb-4 text-center">Which were in the room?</h2>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {pool.map((p) => (
          <button
            key={p.id}
            onClick={() => toggle(p.id)}
            className={`rounded-lg p-3 text-sm font-medium border-2 transition
              ${selected.has(p.id)
                ? "bg-emerald-500 border-emerald-300"
                : "bg-slate-700 border-transparent hover:border-slate-500"}`}
          >
            <div className="text-2xl">{p.emoji}</div>
            {p.label}
          </button>
        ))}
      </div>
      <button
        className="mt-6 w-full py-3 rounded-lg bg-indigo-500 font-bold disabled:opacity-40"
        disabled={selected.size === 0}
        onClick={() => onSubmit([...selected], "select")}
      >
        Submit {selected.size} object{selected.size === 1 ? "" : "s"}
      </button>
    </div>
  );
}
```

- [ ] **Step 3: Verify the suite still passes**

Run: `npm test`
Expected: still green. **Pause for review.**

---

### Task 9: `Results` component

**Files:**
- Create: `memoryverse/src/components/Results.jsx`

Shows the highlighted room + a score summary with an animated count-up.

- [ ] **Step 1: Create `Results`**

Create `memoryverse/src/components/Results.jsx`:
```jsx
import { useEffect, useState } from "react";
import RoomScene from "./RoomScene.jsx";

function useCountUp(target) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const dur = 700;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      setN(Math.round(target * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return n;
}

export default function Results({ round, result, onPlayAgain }) {
  const score = useCountUp(result.score);

  // Build highlight map: every round object is correct or missed.
  const highlight = {};
  for (const o of round.objects) {
    highlight[o.id] = result.correct.includes(o.id) ? "correct" : "missed";
  }

  return (
    <div className="text-slate-100 w-full">
      <div className="text-center mb-6">
        <div className="text-5xl font-black text-emerald-400">{score}</div>
        <div className="text-slate-400">points · {result.accuracy}% accuracy</div>
      </div>

      <RoomScene round={round} highlight={highlight} />

      <div className="max-w-3xl mx-auto mt-6 grid grid-cols-3 gap-3 text-center text-sm">
        <div className="bg-green-900/40 rounded-lg p-3">
          <div className="text-2xl font-bold text-green-400">{result.correct.length}</div>
          correct
        </div>
        <div className="bg-red-900/40 rounded-lg p-3">
          <div className="text-2xl font-bold text-red-400">{result.missed.length}</div>
          missed
        </div>
        <div className="bg-orange-900/40 rounded-lg p-3">
          <div className="text-2xl font-bold text-orange-400">{result.wrong.length}</div>
          wrong
        </div>
      </div>

      {result.wrong.length > 0 && (
        <p className="text-center text-orange-300 mt-3 text-sm">
          Wrong guesses: {result.wrong.join(", ")}
        </p>
      )}

      <div className="text-center mt-8">
        <button
          className="px-8 py-3 rounded-lg bg-indigo-500 font-bold"
          onClick={onPlayAgain}
        >
          Play again
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify the suite still passes**

Run: `npm test`
Expected: still green. **Pause for review.**

---

### Task 10: Sound (`sfx.js`)

**Files:**
- Create: `memoryverse/src/game/sfx.js`

Synthesized Web Audio effects with a remembered mute toggle. No asset files.

- [ ] **Step 1: Create `sfx.js`**

Create `memoryverse/src/game/sfx.js`:
```js
let ctx = null;
let muted = false;

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

function beep({ freq = 440, dur = 0.15, type = "sine", gain = 0.15 }) {
  if (muted) return;
  const ac = audio();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  osc.connect(g).connect(ac.destination);
  const now = ac.currentTime;
  osc.start(now);
  g.gain.setValueAtTime(gain, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.stop(now + dur);
}

export const sfx = {
  tick: () => beep({ freq: 660, dur: 0.06, type: "square", gain: 0.06 }),
  success: () => beep({ freq: 880, dur: 0.18, type: "sine", gain: 0.12 }),
  miss: () => beep({ freq: 160, dur: 0.22, type: "sawtooth", gain: 0.12 }),
  start: () => beep({ freq: 520, dur: 0.2, type: "triangle", gain: 0.12 }),
  results: () => beep({ freq: 740, dur: 0.3, type: "triangle", gain: 0.12 }),
  isMuted: () => muted,
  setMuted: (m) => {
    muted = m;
    try {
      localStorage.setItem("mv_muted", m ? "1" : "0");
    } catch {}
  },
  loadMuted: () => {
    try {
      muted = localStorage.getItem("mv_muted") === "1";
    } catch {}
    return muted;
  },
};
```

- [ ] **Step 2: Verify the suite still passes**

Run: `npm test`
Expected: still green. **Pause for review.**

---

### Task 11: Wire it all together in `App.jsx`

**Files:**
- Modify: `memoryverse/src/App.jsx` (full replace)

This is the integration task: the reducer drives phases, START builds a round, OBSERVE shows the timer + room, RECALL lets the player choose mode, RESULTS scores and replays. Sound fires on transitions; a mute toggle sits in the corner.

For the MVP there is one fixed setting: **8 objects, 30 seconds**.

- [ ] **Step 1: Replace `App.jsx`**

Replace `memoryverse/src/App.jsx` with:
```jsx
import { useReducer, useState, useEffect } from "react";
import { gameReducer, initialState } from "./game/reducer.js";
import { buildRound } from "./game/buildRound.js";
import { scoreRound } from "./game/score.js";
import { sfx } from "./game/sfx.js";
import { nineties } from "./themes/nineties.js";
import RoomScene from "./components/RoomScene.jsx";
import Timer from "./components/Timer.jsx";
import RecallTypeInput from "./components/RecallTypeInput.jsx";
import RecallSelectInput from "./components/RecallSelectInput.jsx";
import Results from "./components/Results.jsx";

const OBJECT_COUNT = 8;
const OBSERVE_SECONDS = 30;

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [recallMode, setRecallMode] = useState(null); // null until chosen
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    setMutedState(sfx.loadMuted());
  }, []);

  function toggleMute() {
    const next = !muted;
    sfx.setMuted(next);
    setMutedState(next);
  }

  function start() {
    sfx.start();
    dispatch({ type: "START_ROUND", round: buildRound(nineties, OBJECT_COUNT) });
  }

  function endObserve() {
    setRecallMode(null);
    dispatch({ type: "END_OBSERVE" });
  }

  function submitRecall(guesses, mode) {
    const result = scoreRound(state.round.objects, guesses, mode);
    sfx.results();
    dispatch({ type: "SUBMIT_RECALL", result });
  }

  function reset() {
    dispatch({ type: "RESET" });
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-8">
      <button
        onClick={toggleMute}
        className="fixed top-4 right-4 text-2xl"
        title={muted ? "Unmute" : "Mute"}
      >
        {muted ? "🔇" : "🔊"}
      </button>

      {state.phase === "start" && (
        <div className="text-center">
          <h1 className="text-5xl font-black mb-2">MemoryVerse</h1>
          <p className="text-slate-400 mb-8">Every memory tells a story.</p>
          <button onClick={start} className="px-10 py-4 rounded-xl bg-emerald-500 text-lg font-bold">
            Begin
          </button>
        </div>
      )}

      {state.phase === "observe" && (
        <div className="w-full">
          <Timer
            seconds={OBSERVE_SECONDS}
            onComplete={endObserve}
            onTick={(r) => r <= 5 && r > 0 && sfx.tick()}
          />
          <RoomScene round={state.round} />
          <div className="text-center mt-4">
            <button onClick={endObserve} className="px-6 py-2 rounded-lg bg-slate-700">
              I'm ready →
            </button>
          </div>
        </div>
      )}

      {state.phase === "recall" && recallMode === null && (
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-6">How do you want to recall?</h2>
          <div className="flex gap-4">
            <button onClick={() => setRecallMode("type")} className="px-8 py-4 rounded-xl bg-indigo-500 font-bold">
              ⌨️ Type them
            </button>
            <button onClick={() => setRecallMode("select")} className="px-8 py-4 rounded-xl bg-purple-500 font-bold">
              👆 Select them
            </button>
          </div>
        </div>
      )}

      {state.phase === "recall" && recallMode === "type" && (
        <RecallTypeInput onSubmit={submitRecall} />
      )}

      {state.phase === "recall" && recallMode === "select" && (
        <RecallSelectInput round={state.round} theme={nineties} onSubmit={submitRecall} />
      )}

      {state.phase === "results" && (
        <Results round={state.round} result={state.result} onPlayAgain={reset} />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Play through both modes in the browser**

Run: `npm run dev` and open `http://localhost:5173`.
Manually verify the full loop:
1. Click **Begin** → hear a start sound, room appears with a 30s timer and 8 objects fading in.
2. In the last 5 seconds, hear ticks; at 0 (or click **I'm ready**) → recall mode chooser appears.
3. **Type path:** add a few real object names (e.g. `sofa`, `tv`) plus a wrong one (e.g. `dragon`) → Submit → results show green/red rings on the room, count-up score, and the wrong guess listed in orange.
4. Click **Play again** → back to start; **Begin** again, this time choose **Select**, tap some real + some decoy (❓) tiles → Submit → results score correctly.
5. Toggle the 🔊/🔇 button — confirm sound stops and the choice persists after refresh.

Expected: all of the above work. **Pause for final review.**

- [ ] **Step 3: Run the full test suite one last time**

Run: `npm test`
Expected: all `score`, `buildRound`, and `reducer` tests PASS.

---

## Self-Review notes

- **Spec coverage:** core loop (Tasks 4, 11) ✓; data-driven 90's room (Task 5) ✓; random placement (Task 3) ✓; both recall modes (Task 8, 11) ✓; scoring with normalization (Task 2) ✓; green/red/orange + accuracy + score (Task 9) ✓; CSS animations + count-up (Tasks 6, 9) ✓; synthesized Web Audio + mute (Task 10, 11) ✓; Vitest tests for the pure modules (Tasks 2–4) ✓; easy run via `npm run dev` (Task 1) ✓.
- **Drop-in readiness:** theme is data (second theme = one file); OBJECT_COUNT/OBSERVE_SECONDS are constants in `App` (difficulty later); no localStorage stats yet (deferred per scope) — only the mute preference is persisted.
- **Type consistency:** `scoreRound(roundObjects, guesses, mode)`, `buildRound(theme, count, rng?)`, reducer actions `START_ROUND | END_OBSERVE | SUBMIT_RECALL | RESET`, and the `{ correct, missed, wrong, accuracy, score }` result shape are used identically across tasks.
- **Git:** intentionally omitted per user's choice to skip git.
