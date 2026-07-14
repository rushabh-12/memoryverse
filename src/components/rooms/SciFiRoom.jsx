import Starfield from "../fx/Starfield.jsx";

export default function SciFiRoom({ children, preview = false }) {
  return (
    <div
      className="relative w-full max-w-3xl mx-auto aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
      style={{ background: "radial-gradient(120% 80% at 50% 0%, #1b2740 0%, #0b1020 60%, #05070f 100%)" }}
    >
      <Starfield count={preview ? 18 : 40} shooting={preview ? 1 : 3} />
      {/* panel grid wall */}
      <div
        className="absolute inset-x-0 top-0 h-[58%]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(80,140,200,.10) 1px, transparent 1px), linear-gradient(90deg, rgba(80,140,200,.10) 1px, transparent 1px)",
          backgroundSize: "56px 44px",
        }}
      />
      {/* viewport to space */}
      <div
        className="absolute left-1/2 -translate-x-1/2 top-[7%] w-[34%] h-[26%] overflow-hidden"
        style={{
          borderRadius: "50%",
          background: "radial-gradient(circle at 30% 30%, #14213f, #060814)",
          border: "3px solid rgba(70,200,255,.5)",
          boxShadow: "0 0 24px rgba(60,180,255,.45) inset",
        }}
      >
        <span
          className="absolute rounded-full"
          style={{ right: "18%", top: "28%", width: 26, height: 26, background: "radial-gradient(circle at 30% 30%, #6fd0ff, #14618f)", boxShadow: "0 0 16px rgba(80,200,255,.6)" }}
        />
      </div>
      {/* console shelf line */}
      <div
        className="absolute left-[6%] right-[6%] top-[38%] h-[6px] rounded"
        style={{ background: "linear-gradient(#1a2c4a,#0c1830)", boxShadow: "0 0 16px rgba(50,170,230,.5)" }}
      />
      {/* floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-[40%]"
        style={{ background: "linear-gradient(#0a1530,#060a16)", borderTop: "2px solid rgba(60,200,255,.35)" }}
      />
      {children}
    </div>
  );
}
