import { useMemo } from "react";

// Falling + shooting stars for the sci-fi theme. Deterministic-free: positions
// are generated once per mount via index-based spreading (no Math.random in render path issues).
export default function Starfield({ count = 40, shooting = 3 }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 53) % 100,
        dur: 2 + ((i * 7) % 40) / 10,
        delay: -(((i * 13) % 50) / 10),
        size: 1 + (i % 3) * 0.6,
      })),
    [count]
  );
  const shoots = useMemo(
    () =>
      Array.from({ length: shooting }, (_, i) => ({
        top: (i * 37) % 120,
        dur: 3 + ((i * 11) % 30) / 10,
        delay: -(((i * 17) % 60) / 10),
      })),
    [shooting]
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {stars.map((s, i) => (
        <span
          key={`s${i}`}
          className="absolute rounded-full"
          style={{
            left: `${s.left}%`,
            top: 0,
            width: s.size,
            height: s.size,
            background: "#cfe8ff",
            boxShadow: "0 0 6px #aee0ff",
            animation: `mvFall ${s.dur}s linear infinite`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
      {shoots.map((s, i) => (
        <span
          key={`sh${i}`}
          className="absolute"
          style={{
            top: s.top,
            left: 0,
            width: 90,
            height: 2,
            background: "linear-gradient(90deg, rgba(174,224,255,0), #cfe8ff)",
            animation: `mvShoot ${s.dur}s linear infinite`,
            animationDelay: `${s.delay}s`,
            opacity: 0.8,
          }}
        />
      ))}
    </div>
  );
}
