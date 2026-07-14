// 90's nostalgia overlay: Memphis squiggle/zigzag pattern, CRT scanlines + vignette,
// an occasional VHS tracking-line roll, and a glooping lava lamp.
// Pointer-events disabled so it never blocks clicks; sits absolutely within a relative parent.
export default function NinetiesFX({ lavaLamp = true }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Memphis dots + squiggles */}
      <div
        className="absolute inset-0"
        style={{
          opacity: 0.45,
          backgroundImage: [
            "radial-gradient(circle at 12% 20%, #ff5fa2 0 5px, transparent 6px)",
            "radial-gradient(circle at 82% 72%, #18c3c3 0 5px, transparent 6px)",
            "radial-gradient(circle at 60% 14%, #8a5cff 0 4px, transparent 5px)",
            "repeating-linear-gradient(45deg, transparent 0 18px, rgba(24,195,195,.22) 18px 22px)",
            "repeating-linear-gradient(-45deg, transparent 0 26px, rgba(255,95,162,.16) 26px 30px)",
          ].join(","),
          backgroundSize: "140px 140px, 160px 160px, 120px 120px, 80px 80px, 90px 90px",
        }}
      />
      {/* zigzag strip near the top */}
      <div
        className="absolute left-0 right-0"
        style={{
          top: 6,
          height: 16,
          opacity: 0.6,
          background:
            "linear-gradient(135deg,#18c3c3 25%,transparent 25%) -10px 0, linear-gradient(225deg,#18c3c3 25%,transparent 25%) -10px 0, linear-gradient(315deg,#ff5fa2 25%,transparent 25%), linear-gradient(45deg,#ff5fa2 25%,transparent 25%)",
          backgroundSize: "20px 20px",
        }}
      />
      {/* VHS tracking line */}
      <div
        className="absolute left-0 right-0"
        style={{ height: 10, background: "rgba(255,255,255,.25)", filter: "blur(2px)", animation: "mvRoll 7s linear infinite" }}
      />
      {/* lava lamp */}
      {lavaLamp && (
        <div
          className="absolute"
          style={{
            bottom: 14,
            right: 18,
            width: 40,
            height: 96,
            background: "linear-gradient(#3a1d5c,#5e2a86)",
            border: "3px solid #2a1442",
            borderRadius: "18px 18px 6px 6px",
            overflow: "hidden",
            boxShadow: "0 6px 12px rgba(0,0,0,.35)",
          }}
        >
          <span
            className="absolute rounded-full"
            style={{ left: "50%", transform: "translateX(-50%)", width: 22, height: 22, background: "radial-gradient(circle at 40% 35%,#ff8ad1,#ff3d8b)", animation: "mvBlob 6s ease-in-out infinite" }}
          />
          <span
            className="absolute rounded-full"
            style={{ left: "50%", transform: "translateX(-50%)", width: 14, height: 14, background: "radial-gradient(circle at 40% 35%,#ff8ad1,#ff3d8b)", animation: "mvBlob 7s ease-in-out infinite", animationDelay: "-3s" }}
          />
        </div>
      )}
      {/* CRT scanlines + vignette (on top) */}
      <div
        className="absolute inset-0"
        style={{
          background: "repeating-linear-gradient(transparent 0 2px, rgba(0,0,0,.12) 2px 3px)",
          boxShadow: "inset 0 0 110px rgba(60,30,0,.55)",
        }}
      />
    </div>
  );
}
