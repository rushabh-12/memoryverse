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
