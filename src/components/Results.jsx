import { useEffect, useState } from "react";
import RoomScene from "./RoomScene.jsx";
import { sfx } from "../game/sfx.js";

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

  // Per-object reveal SFX, staggered to match the fade-in (60ms/object + base).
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
