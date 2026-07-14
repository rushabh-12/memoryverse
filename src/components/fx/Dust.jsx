import { useMemo } from "react";

// Warm floating dust motes for the 90's theme.
export default function Dust({ count = 26 }) {
  const motes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 41) % 100,
        dur: 5 + ((i * 9) % 60) / 10,
        delay: -(((i * 19) % 80) / 10),
      })),
    [count]
  );
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {motes.map((m, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${m.left}%`,
            top: 0,
            width: 4,
            height: 4,
            background: "rgba(255,240,210,.7)",
            boxShadow: "0 0 6px rgba(255,230,180,.6)",
            animation: `mvFloat ${m.dur}s linear infinite`,
            animationDelay: `${m.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
