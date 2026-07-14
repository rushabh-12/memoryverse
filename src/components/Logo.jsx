const PALETTE = {
  scifi: {
    orb: "radial-gradient(circle at 50% 45%, #0b2438 0%, #103f5c 42%, #2f9fd0 78%, #7fe3ff 100%)",
    shadow: "0 0 60px rgba(90,210,255,.7), inset 0 0 60px rgba(0,0,0,.65)",
    rim: "2px solid rgba(160,230,255,.5)",
    rimShadow: "0 0 20px rgba(127,227,255,.55) inset",
    innerText: "linear-gradient(90deg,#cdeeff,#fff,#cdeeff)",
    textGlow: "drop-shadow(0 0 14px rgba(120,210,255,.85))",
  },
  nineties: {
    orb: "radial-gradient(circle at 50% 45%, #5a3410 0%, #9c5a1e 42%, #d99a3c 78%, #ffd98a 100%)",
    shadow: "0 0 50px rgba(255,190,90,.6), inset 0 0 50px rgba(60,30,0,.6)",
    rim: "2px solid rgba(255,225,170,.6)",
    rimShadow: "0 0 18px rgba(255,200,120,.5) inset",
    innerText: "linear-gradient(90deg,#fff0d0,#fff,#fff0d0)",
    textGlow: "drop-shadow(0 0 12px rgba(255,180,90,.85))",
  },
};

export default function Logo({ theme = "scifi" }) {
  const p = PALETTE[theme] || PALETTE.scifi;

  const orbDiam = "clamp(240px, 52vmin, 540px)";

  return (
    <div
      className="relative flex-shrink-0 flex items-center justify-center"
      style={{ width: orbDiam, height: orbDiam }}
    >
      {/* orb body */}
      <div
        className="absolute inset-0 rounded-full animate-[mvPulse_2.6s_ease-in-out_infinite]"
        style={{ background: p.orb, boxShadow: p.shadow, transition: "background .6s, box-shadow .6s" }}
      />
      {/* rotating filaments */}
      <div
        className="absolute inset-0 rounded-full animate-[mvSpin_10s_linear_infinite]"
        style={{
          background: "repeating-conic-gradient(from 0deg, transparent 0 16deg, rgba(255,255,255,.14) 16deg 18deg)",
          mixBlendMode: "screen",
        }}
      />
      {/* rim ring */}
      <div className="absolute rounded-full" style={{ inset: "5%", border: p.rim, boxShadow: p.rimShadow }} />

      {/* Title centered on orb */}
      <span
        className="relative z-10 font-black text-center select-none"
        style={{
          fontSize: "clamp(1.8rem, 7vmin, 4.5rem)",
          backgroundImage: p.innerText,
          backgroundSize: "200% auto",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          animation: "mvShimmer 3s linear infinite",
          filter: p.textGlow,
          letterSpacing: "0.04em",
        }}
      >
        MemoryVerse
      </span>
    </div>
  );
}
