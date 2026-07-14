# MemoryVerse v2 — Graphics & Theme Overhaul Design

**Date:** 2026-05-30
**Status:** Approved for planning
**Builds on:** the v1 MVP (`docs/superpowers/specs/2026-05-30-memoryverse-mvp-design.md`), which is built and verified.

## Goal

Replace the placeholder emoji with real, cinematic graphics and ship **two selectable themes** — a movie-style **sci-fi room** and a warm **90's room** — while keeping setup trivial (`npm run dev`). Fix the v1 feedback that "items look small and the room feels big and empty": objects get bigger, sit on furniture/surfaces, and the room is furnished so it reads as a real place.

## Decisions locked during brainstorming

- **No emoji.** Objects are line-art **SVG icons from [game-icons.net](https://game-icons.net/)** (license **CC BY 3.0**, one-line credit). Monochrome, recolorable.
- **One rendering technique for both themes** — line-art SVG — for code consistency, tiny files, no asset pipeline, and so the existing green/red highlight system keeps working by recoloring.
- **Rooms are CSS-drawn** (no image files): a dark neon sci-fi set and a warm retro 90's set.
- **Theme is chosen after Begin**, as its own phase.
- **Structured-random placement**: realistic surface slots + randomized object→slot assignment + jitter. Looks real, stays unpredictable.
- **Smart audio**: background music on menu/results, quiet ambient tone during memorize/recall, plus the (currently unused) per-object success/miss SFX on the results reveal. Separate music toggle.

## 1. Game flow

```
START ─Begin→ CHOOSE-THEME ─pick→ OBSERVE ─timer/ready→ RECALL ─submit→ RESULTS ─play again→ START
                │ Sci-fi                                   (Type or Select)
                │ 90's
```

A new `choose-theme` phase sits between `start` and `observe`. Selecting a theme builds the round from that theme's data and enters `observe`.

**Reducer change:** add `CHOOSE_THEME` (carries `theme` + the freshly built `round`) which sets `phase: "observe"`. `START_ROUND` is replaced/renamed by the flow: `start` → Begin dispatches `BEGIN` (phase `choose-theme`); choosing a theme dispatches `CHOOSE_THEME`.

Reducer states: `start → choose-theme → observe → recall → results → (reset) start`.
Actions: `BEGIN`, `CHOOSE_THEME {theme, round}`, `END_OBSERVE`, `SUBMIT_RECALL {result}`, `RESET`.

## 2. Graphics

### 2.1 Objects — recolorable SVG icons
- The specific icons we need are downloaded from game-icons.net into `src/assets/icons/<id>.svg` (committed to the repo so setup needs no network).
- `src/components/Icon.jsx` renders an icon inline (imported as a React component via Vite's `?react` SVGR, or as raw markup) so its stroke/fill can be set by CSS `currentColor`.
- Per-theme palette: sci-fi = neon cyan (`#7fe3ff`) with glow; 90's = warm cream (`#fff3df`) with soft shadow.
- Highlights reuse the existing system: `correct` → green (`#67f7a3`) glow, `missed` → red (`#ff6f7a`) glow, applied by swapping the icon color class.
- Objects render ~1.6–1.8× the v1 size, responsive to room size, each with a drop shadow.

### 2.2 Rooms — CSS-drawn, one per theme
- `SciFiRoom`: radial dark gradient, panel grid wall, perspective neon-grid floor, a viewport ellipse with a starfield + planet, a glowing console shelf.
- `NinetiesRoom`: warm wallpaper gradient, framed window with mullions, wooden wall shelf, boxy sofa, oval rug, floor line.
- Each room exposes the same **slot layout contract** (below) so `RoomScene` can place objects identically regardless of theme.

## 3. Structured-random placement

Each theme defines **surface slots** grouped by zone:

```js
slots: {
  shelf:   [ {x, y}, {x, y}, {x, y} ],   // on the wall shelf/console
  surface: [ {x, y}, {x, y} ],           // on sofa / side table
  floor:   [ {x, y}, {x, y}, {x, y}, {x, y} ],
}
```

`buildRound(theme, count, rng = Math.random)` (pure, tested):
1. Shuffle the theme's objects, take `count` (clamped to available objects AND total slot capacity).
2. Flatten all slots into one list, shuffle, assign each picked object to a distinct slot.
3. Jitter each assigned object's `x`/`y` by a small amount within bounds.
4. Return `{ themeId, objects: [{ ...object, x, y }] }` — same shape as v1, so `RoomScene`/scoring are unaffected downstream.

Guarantees (tested): exactly `min(count, objects, slots)` objects; no two objects share a slot; all positions within 0–100 bounds.

## 4. Audio

### 4.1 Files
- `public/audio/music-loop.<ext>` — one royalty-free background loop.
- `public/audio/ambient.<ext>` — a quiet ambient room tone.
- These are the project's first asset files. `npm run dev` still works with no extra steps. If a file 404s, audio degrades silently (synth SFX still play).

### 4.2 `src/game/music.js`
Owns an `<Audio>`-element-based controller (separate from the Web Audio `sfx.js`):
- `playMusic()` / `duckToAmbient()` / `stop()` — crossfade music ↔ ambient by phase.
- `setMusicMuted(bool)` + `loadMusicMuted()` — persisted in `localStorage` (`mv_music_muted`), independent of the SFX mute.
- Music starts only after a user gesture (the Begin click), satisfying browser autoplay rules.

### 4.3 Phase → audio mapping (wired in `App.jsx`)
| Phase | Audio |
|-------|-------|
| start / choose-theme | music loop |
| observe / recall | duck to ambient tone |
| results | music loop + the existing `sfx.results` flourish |

### 4.4 Reveal SFX
On the RESULTS reveal, as each highlight ring animates in, play `sfx.success()` for a correct object and `sfx.miss()` for a missed one (staggered with the existing animation delay). Respects the SFX mute.

## 5. Components & files

**New:**
- `src/themes/scifi.js` — sci-fi theme (objects with `icon` keys, `decoys`, `slots`).
- `src/components/Icon.jsx` — inline recolorable SVG renderer.
- `src/components/rooms/SciFiRoom.jsx`, `src/components/rooms/NinetiesRoom.jsx` — the two CSS scenes (render children into their frame).
- `src/components/ChooseTheme.jsx` — theme picker (two cards, each a mini preview).
- `src/components/Logo.jsx` — animated orb + centered "MemoryVerse" title (start screen + favicon).
- `src/game/music.js` — background music/ambient controller.
- `src/assets/icons/*.svg` — downloaded game-icons set.

**Changed:**
- `src/themes/nineties.js` — add `icon` per object + `slots`.
- `src/components/RoomScene.jsx` — pick the room component by `themeId`, place `ObjectSprite`s into theme slots, pass `highlight`.
- `src/components/ObjectSprite.jsx` — render `<Icon>` instead of an emoji span; keep highlight ring + fade-in.
- `src/components/Results.jsx` — trigger per-object reveal SFX.
- `src/game/buildRound.js` — slot-aware placement (pure).
- `src/game/reducer.js` — `BEGIN` + `CHOOSE_THEME` actions, `choose-theme` phase.
- `src/App.jsx` — add choose-theme phase, theme state, wire `music.js` + reveal SFX, add the music toggle.

**Unchanged:** `src/game/score.js` and its tests (object id space and result shape are identical).

## 6. Testing

- `buildRound` (rewritten): exact count incl. slot-capacity clamp; no two objects in the same slot; positions in bounds; carries `themeId`; deterministic with injected `rng`.
- `reducer`: `BEGIN` → choose-theme; `CHOOSE_THEME` → observe with round+theme; existing transitions; unknown action ignored.
- `score`: existing tests must stay green untouched.
- Manual/Playwright playthrough (as in v1): both themes selectable, objects render as recolored SVGs on surfaces, results highlights + reveal SFX fire, music plays on menu and ducks during observe, both toggles persist.

## 6a. Title logo (added)

An animated, self-contained CSS/SVG hero logo on the START screen (no asset files):
- A pulsing neon **orb** (radial cyan gradient, darkened center for legibility, glowing rim, slowly rotating neural filaments).
- **"MemoryVerse"** centered *inside* the orb, stacked as "Memory / Verse", white shimmer-sweep text with glow.
- Tagline below: "Every memory tells a story". The **Begin** button sits beneath.
- Lives in `src/components/Logo.jsx`; reused (smaller, static) as the favicon source.

## 6b. Themed home + nostalgia + per-theme music (added)

**Theme selection moves to the home screen** (no separate `choose-theme` phase). The home shows the logo, a Sci-Fi / 90's toggle, and Begin. Selecting a theme transforms the hero and background live; Begin starts the game with the selected theme.

- **Theme-reactive hero:** sci-fi = neon cyan orb on a dark starfield with **falling + shooting stars**; 90's = warm amber orb on a warm backdrop with **floating dust motes**. The "MemoryVerse" title stays centered in the orb.
- **90's nostalgia (all of it):** Memphis-style squiggle/zigzag pattern (teal/magenta) + warm grain; CRT scanlines + vignette + an occasional VHS tracking-line roll; a glooping lava lamp; "★ BE KIND, REWIND ★" microcopy + "Please Stand By" loading text in a monospace retro font. These apply to the 90's home and 90's room.
- **Per-theme music:** two background loops — a spacey/synth loop for sci-fi, a warm retro loop for 90's. Music is **theme-specific** and swaps when the home toggle changes.
- **Per-theme ambient** (during observe/recall): sci-fi = low space hum (synth); 90's = TV-static hum (synth). 90's room load plays a CRT "click-on"; optional dial-up screech easter egg when 90's is selected on the home.
- **Music starts as early as the browser allows:** best-effort autoplay on the home screen, guaranteed to begin on the first user interaction (theme toggle or Begin), since browsers block audio before a gesture.
- Independent **music** and **SFX** mute toggles, both persisted.

**Flow (revised):** `START/HOME (pick theme → hero+music react → Begin)` → `OBSERVE` → `RECALL` → `RESULTS` → (play again) → home.

## 7. Out of scope (deferred, architecture accommodates)

Difficulty levels, localStorage stats/streak, StoryVerse, analytics/insights, multiplayer.

## 8. Licensing / credits

A small footer credit: "Object icons by game-icons.net (CC BY 3.0)" plus the music track's required attribution if any. Recorded in `README.md` and shown unobtrusively in the app.
