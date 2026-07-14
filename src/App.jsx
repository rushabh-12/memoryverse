import { useReducer, useState, useEffect } from "react";
import { gameReducer, initialState } from "./game/reducer.js";
import { buildRound } from "./game/buildRound.js";
import { scoreRound } from "./game/score.js";
import { sfx } from "./game/sfx.js";
import { music } from "./game/music.js";
import { nineties } from "./themes/nineties.js";
import { scifi } from "./themes/scifi.js";
import Home from "./components/Home.jsx";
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
  const [muted, setMuted] = useState(false);
  const [standBy, setStandBy] = useState(false);

  useEffect(() => {
    // single mute controls both music and SFX; seed from either stored flag
    const m = sfx.loadMuted() || music.loadMuted();
    sfx.setMuted(m);
    music.setMuted(m);
    setMuted(m);
  }, []);

  // Music follows the phase.
  useEffect(() => {
    if (state.phase === "start" || state.phase === "results") music.playMusic(state.themeId || undefined);
    else if (state.phase === "observe" || state.phase === "recall") music.duckToAmbient(state.themeId);
  }, [state.phase, state.themeId]);

  const theme = state.themeId ? THEMES[state.themeId] : null;

  // Home: theme toggled -> swap music live + dial-up easter egg for 90's.
  function onThemeChange(t) {
    music.setTheme(t);
    music.playMusic(t);
    if (t === "nineties") sfx.dialup();
  }

  function begin(t) {
    sfx.start();
    music.playMusic(t);
    const round = buildRound(THEMES[t], OBJECT_COUNT);
    dispatch({ type: "START_GAME", round, themeId: t });
    if (t === "nineties") {
      sfx.crtClick();
      setStandBy(true);
      setTimeout(() => setStandBy(false), 600);
    }
  }

  function endObserve() { setRecallMode(null); dispatch({ type: "END_OBSERVE" }); }
  function submitRecall(guesses, mode) {
    const result = scoreRound(state.round.objects, guesses, mode);
    dispatch({ type: "SUBMIT_RECALL", result });
  }
  function reset() { dispatch({ type: "RESET" }); }

  function toggleSound() {
    const n = !muted;
    sfx.setMuted(n);
    music.setMuted(n);
    setMuted(n);
    if (!n && (state.phase === "start" || state.phase === "results")) music.playMusic(state.themeId || undefined);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="fixed top-4 right-4 text-2xl z-50">
        <button onClick={toggleSound} title={muted ? "Sound on" : "Sound off"}>{muted ? "🔇" : "🔊"}</button>
      </div>

      {state.phase === "start" && (
        <Home initialTheme="scifi" onThemeChange={onThemeChange} onBegin={begin} />
      )}

      {state.phase === "observe" && (
        <div className="w-full">
          <Timer seconds={OBSERVE_SECONDS} onComplete={endObserve} onTick={(r) => r <= 5 && r > 0 && sfx.tick()} />
          <RoomScene round={state.round} />
          {standBy && (
            <p className="text-center mt-3 font-mono text-amber-200 tracking-widest">▣ PLEASE STAND BY ▣</p>
          )}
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

      <footer className="fixed bottom-2 text-[10px] text-slate-600">MemoryVerse</footer>
    </div>
  );
}
