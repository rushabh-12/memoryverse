import { useState } from "react";
import Logo from "./Logo.jsx";
import Starfield from "./fx/Starfield.jsx";
import Dust from "./fx/Dust.jsx";

const BG = {
  scifi: "radial-gradient(circle at 50% 30%, #16233f, #070b16 70%)",
  nineties: "radial-gradient(circle at 50% 30%, #d8b27a, #7a5230 75%)",
};

export default function Home({ initialTheme = "scifi", onThemeChange, onBegin }) {
  const [theme, setTheme] = useState(initialTheme);

  function pick(t) {
    if (t === theme) return;
    setTheme(t);
    onThemeChange?.(t);
  }

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      style={{ background: BG[theme], transition: "background .6s" }}
    >
      {theme === "scifi" ? <Starfield count={70} shooting={5} /> : <Dust count={44} />}

      <div className="relative z-10 h-full flex flex-col items-center justify-center gap-3 px-4">
        <Logo theme={theme} />

        {theme === "scifi" ? (
          <div className="text-[#5e7fa6] text-xs tracking-[3px] uppercase">Every memory tells a story</div>
        ) : (
          <div className="text-[#3a1500] text-xs tracking-[3px] uppercase">Every memory tells a story</div>
        )}

        <div className="flex gap-3 mt-1">
          <button
            onClick={() => pick("scifi")}
            className={`px-5 py-2 rounded-lg font-bold border-2 transition ${theme === "scifi" ? "border-cyan-400 text-cyan-300 bg-black/30" : "border-transparent text-slate-300 bg-black/20"}`}
          >
            🛰️ Sci-Fi Lab
          </button>
          <button
            onClick={() => pick("nineties")}
            className={`px-5 py-2 rounded-lg font-bold border-2 transition ${theme === "nineties" ? "border-amber-300 text-amber-200 bg-black/30" : "border-transparent text-slate-200 bg-black/20"}`}
          >
            📺 90's Room
          </button>
        </div>

        <button
          onClick={() => onBegin?.(theme)}
          className="mt-2 px-10 py-4 rounded-xl bg-emerald-500 text-emerald-950 text-lg font-extrabold hover:bg-emerald-400 transition"
        >
          Begin ▶
        </button>

        <div className="flex gap-3 mt-2">
          <div className={`px-4 py-2 rounded-lg border text-xs font-bold tracking-widest uppercase opacity-60 cursor-not-allowed select-none ${theme === "scifi" ? "border-cyan-800 text-cyan-600" : "border-[#3a1500] text-[#3a1500]"}`}>
            📖 Story Mode — Coming Soon
          </div>
          <div className={`px-4 py-2 rounded-lg border text-xs font-bold tracking-widest uppercase opacity-60 cursor-not-allowed select-none ${theme === "scifi" ? "border-cyan-800 text-cyan-600" : "border-[#3a1500] text-[#3a1500]"}`}>
            🏆 Levels — Coming Soon
          </div>
        </div>
      </div>
    </div>
  );
}
