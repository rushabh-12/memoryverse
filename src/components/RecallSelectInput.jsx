import { useMemo, useState } from "react";
import Icon from "./Icon.jsx";
import { sfx } from "../game/sfx.js";

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function RecallSelectInput({ round, theme, onSubmit }) {
  // Pool = real objects in this round + decoys. Decoys use their id as the icon key
  // (every decoy id has matching art in ICONS), so no tile is ever missing an icon.
  const pool = useMemo(() => {
    const real = round.objects.map((o) => ({ id: o.id, label: o.label, icon: o.icon }));
    const decoyObjs = (theme.decoys || []).map((d) => ({
      id: d,
      label: d.charAt(0).toUpperCase() + d.slice(1),
      icon: d,
    }));
    return shuffle([...real, ...decoyObjs]);
  }, [round, theme]);

  const [selected, setSelected] = useState(() => new Set());

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        sfx.pick(); // jingle on select
      }
      return next;
    });
  }

  return (
    <div className="w-full max-w-2xl mx-auto text-slate-100">
      <h2 className="text-2xl font-bold mb-4 text-center">Which were in the room?</h2>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {pool.map((p) => (
          <button
            key={p.id}
            onClick={() => toggle(p.id)}
            className={`rounded-xl p-3 text-sm font-medium border-2 transition flex flex-col items-center gap-1
              ${selected.has(p.id)
                ? "bg-emerald-500 border-emerald-300 text-emerald-950"
                : "bg-slate-700 border-transparent hover:border-slate-500 text-slate-100"}`}
          >
            <Icon id={p.icon} className="w-14 h-14" />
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
