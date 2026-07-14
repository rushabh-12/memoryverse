# MemoryVerse — Phase 1 MVP Design

**Date:** 2026-05-30
**Status:** Approved for planning
**Scope:** Single-mode, frontend-only, no backend. The goal is a small, polished, easy-to-run build that validates whether the memory-room mechanic is fun.

---

## 1. Goal & guiding constraints

Validate the **Classic Memory Room** gameplay loop in the browser. Optimize for **easy setup and fast iteration** — `npm install && npm run dev` and it's live.

- No authentication, database, multiplayer, AI, or server-side APIs.
- Everything runs in the browser.
- The first build ships the **core loop + scoring + sound/animation** with **one 90's room**. The data model is built so the modern theme, difficulty levels, and localStorage stats drop in later with no rework.

---

## 2. Tech stack

- **Vite + React + Tailwind CSS** — single-page app, no SSR, no router.
- **Vitest** for unit tests (ships naturally with Vite).
- **Web Audio API** for synthesized sound effects (zero audio asset files).
- Deploys free to Vercel/Netlify later (static build).

Rationale: the MVP has no routing or backend needs, so a Vite SPA is far simpler than Next.js while using the same React + Tailwind skills. (Original doc specified Next.js; consciously simplified for setup speed.)

---

## 3. Architecture

A single SPA with **one screen that swaps between phases**. No routing.

### 3.1 Data-driven rooms

A **theme** is plain data (one file per theme):

```js
// themes/nineties.js
{
  id: "nineties",
  name: "90's Living Room",
  objects: [
    { id: "chair", label: "Chair", emoji: "🪑", category: "furniture", zone: "floor" },
    { id: "clock", label: "Clock", emoji: "🕰️", category: "decor",     zone: "wall"  },
    // ...
  ],
  decoys: ["umbrella", "guitar", /* ... */]   // used by Select mode
}
```

- `objects` — the items that can appear in the room. `zone` constrains where an object may be placed (`floor`, `wall`, `shelf`).
- `decoys` — plausible items that were NOT in the room, mixed into Select mode.

Adding the modern theme later = adding one more theme file. No code changes.

### 3.2 Round building

```js
buildRound(theme, count) → {
  themeId,
  objects: [ { ...themeObject, x, y } ],   // x/y as % within the room frame
}
```

A **pure function**. It shuffles which objects appear, picks `count` of them, and jitters each object's position within its `zone` so no two playthroughs look identical ("randomly placed items"). Positions are clamped to stay within the room frame bounds.

---

## 4. Game flow (state machine)

A single `useReducer` drives the whole game. Phase transitions are explicit and testable.

```
START ──▶ OBSERVE ──▶ RECALL ──▶ RESULTS ──▶ (play again) ──▶ START
```

| Phase | What happens |
|-------|--------------|
| **START**   | Title + "Begin" button. (Later: theme/difficulty pickers drop in here.) |
| **OBSERVE** | CSS-drawn room with randomly placed objects + countdown timer. Auto-advances when the timer hits 0, or player clicks "I'm ready". |
| **RECALL**  | Room hidden. Player picks **Type** or **Select** mode, then enters remembered objects. |
| **RESULTS** | Room reappears with every object highlighted — **green** = correct, **red** = missed — plus an **orange** list of wrong guesses. Shows accuracy % and score. "Play again" resets. |

**Reducer actions:** `START_ROUND`, `END_OBSERVE`, `SUBMIT_RECALL`, `RESET`.

---

## 5. Components

Each component has one clear job and is understandable in isolation.

| Component | Responsibility |
|-----------|----------------|
| `App` | Holds the reducer; renders the current phase. |
| `RoomScene` | Draws the CSS room frame + positioned `ObjectSprite`s. Takes a `highlight` map prop so RESULTS can reuse it with colors. |
| `ObjectSprite` | One emoji object at an x/y position; optional green/red highlight ring. |
| `Timer` | Countdown ring/bar; fires `onComplete`. |
| `RecallTypeInput` | Text box + add button; builds a list of typed guesses. |
| `RecallSelectInput` | Grid of real objects + decoys; tap to toggle. |
| `Results` | Reuses `RoomScene` with highlights + renders the score summary. |

**Key reuse:** `RoomScene` renders both OBSERVE and RESULTS — same room, different highlighting — so spatial memory stays intact ("the key was *there*").

---

## 6. Recall input — two modes, player chooses

At the start of the RECALL phase the player picks one:

- **Type mode (pure recall):** type object names one at a time into a list.
- **Select mode (recognition):** a grid of the real objects mixed with decoys; tap the ones you remember.

---

## 7. Scoring

A single **pure module** `score.js` — no React, fully unit-tested. This is where bugs would hide, so it is TDD'd first.

```js
scoreRound(roundObjects, guesses, mode) → {
  correct: [...ids],
  missed:  [...ids],
  wrong:   [...rawGuesses],
  accuracy: 0–100,
  score:   number
}
```

- **Select mode:** exact set comparison — guesses are object ids. Unambiguous.
- **Type mode:** each typed guess is normalized then matched to an object id:
  - lowercase, trim whitespace
  - strip a trailing plural `s`
  - check a small per-object synonym map (e.g. `couch → sofa`)
  - Unmatched guesses → `wrong`. Objects with no matching guess → `missed`. Duplicate guesses count once.
- **Score:** `correct × 10`, minus a small penalty per wrong guess (so spamming names doesn't help). **Accuracy** = `correct / total objects`.

No AI required.

---

## 8. Game feel — sound & animation

### 8.1 Animation (CSS/Tailwind transitions only, no library)
- Objects **fade/pop in** with a slight stagger when OBSERVE starts.
- Smooth **cross-fade** between phases.
- RESULTS: highlight rings **animate in** (green/red) one by one; the score **counts up** to its final value.

### 8.2 Sound — synthesized, zero assets
A small `sfx.js` helper uses the **Web Audio API** to synthesize effects — no audio files, no asset pipeline, no copyright concerns:
- soft **countdown tick** during the last 5 seconds
- **success chime** on a correct reveal
- **dull thud** on a miss
- small **start** and **results** flourishes
- a **mute toggle** that is respected and remembered

`sfx.js` is the single place to later swap in real audio files if desired.

---

## 9. Testing

- **`score.js`** — thorough unit tests: exact-set for Select mode; Type-mode normalization edge cases (plurals, synonyms, typos that should NOT match, duplicate guesses, empty input).
- **`buildRound`** — returns the requested count, no duplicate objects, positions within bounds.
- **Reducer** — clean phase transitions for each action.
- Components stay thin enough to verify by eye in the browser; no heavy DOM-testing harness for the MVP.

Run: `npm install` → `npm run dev` → `localhost:5173`. Tests: `npm test`.

---

## 10. Out of scope (architecture already accommodates as drop-ins)

- Modern theme (second theme file)
- Difficulty levels (object count + timer length)
- localStorage stats (best score, average accuracy, streak, session history)
- StoryVerse mode, analytics/insights, multiplayer

---

## 11. File layout (proposed)

```
memoryverse/
  index.html
  package.json
  vite.config.js
  src/
    main.jsx
    App.jsx
    game/
      reducer.js          # phase state machine
      buildRound.js       # pure round builder
      score.js            # pure scoring
      sfx.js              # Web Audio effects
    themes/
      nineties.js
    components/
      RoomScene.jsx
      ObjectSprite.jsx
      Timer.jsx
      RecallTypeInput.jsx
      RecallSelectInput.jsx
      Results.jsx
    test/
      score.test.js
      buildRound.test.js
      reducer.test.js
```
