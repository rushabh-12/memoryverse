import Icon from "./Icon.jsx";

const RING = {
  correct: "ring-4 ring-green-400 drop-shadow-[0_0_12px_rgba(80,250,150,.9)]",
  missed: "ring-4 ring-red-400 drop-shadow-[0_0_12px_rgba(255,90,100,.9)]",
};

// NOTE: deliberately NO `title`/tooltip and NO hover label during observe —
// revealing names on hover would let players cheat the memory test.
// The label is shown ONLY when `highlight` is set (the results screen).
export default function ObjectSprite({ object, highlight, index = 0 }) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center animate-[fadeIn_0.4s_ease-out_forwards]"
      style={{ left: `${object.x}%`, top: `${object.y}%`, animationDelay: `${index * 60}ms`, opacity: 0 }}
      data-object={object.id}
    >
      <div className={`rounded-2xl ${highlight ? RING[highlight] : "drop-shadow-[0_6px_5px_rgba(0,0,0,.5)]"}`}>
        <Icon id={object.icon} className="w-20 h-20 md:w-24 md:h-24" />
      </div>
      {highlight && (
        <span className="mt-1 text-xs font-semibold text-white bg-black/70 px-2 py-0.5 rounded">
          {object.label}
        </span>
      )}
    </div>
  );
}
