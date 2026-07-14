import NinetiesFX from "../fx/NinetiesFX.jsx";

export default function NinetiesRoom({ children, preview = false }) {
  return (
    <div
      className="relative w-full max-w-3xl mx-auto aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
      style={{ background: "linear-gradient(#caa978 0 60%, #6b4a2a 60% 62%, #84572b 62% 100%)" }}
    >
      {/* window */}
      <div
        className="absolute top-[9%] left-[7%] w-[20%] h-[28%] rounded"
        style={{ background: "linear-gradient(#bfe3f2,#8fc6df)", border: "7px solid #efe4cf" }}
      />
      {/* wall shelf */}
      <div
        className="absolute right-[6%] top-[35%] w-[42%]"
        style={{ height: 10, background: "linear-gradient(#6b4a2a,#4e3318)", boxShadow: "0 6px 8px rgba(0,0,0,.3)", borderRadius: 2 }}
      />
      {/* rug */}
      <div
        className="absolute bottom-[5%] left-1/2 -translate-x-1/2 w-[56%] h-[10%]"
        style={{ background: "radial-gradient(ellipse, #9a6b3b, #7d5026)", opacity: 0.55, borderRadius: "50%" }}
      />
      {children}
      {/* nostalgia overlay on top (pointer-events none) */}
      <NinetiesFX lavaLamp={!preview} />
    </div>
  );
}
