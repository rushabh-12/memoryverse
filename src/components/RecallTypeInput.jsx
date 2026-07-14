import { useState } from "react";

export default function RecallTypeInput({ onSubmit }) {
  const [text, setText] = useState("");
  const [guesses, setGuesses] = useState([]);

  function add() {
    const t = text.trim();
    if (!t) return;
    setGuesses((g) => [...g, t]);
    setText("");
  }

  return (
    <div className="w-full max-w-md mx-auto text-slate-100">
      <h2 className="text-2xl font-bold mb-4 text-center">What do you remember?</h2>
      <div className="flex gap-2">
        <input
          className="flex-1 rounded-lg px-3 py-2 text-slate-900"
          placeholder="type an object…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          autoFocus
        />
        <button className="px-4 py-2 rounded-lg bg-emerald-500 font-semibold" onClick={add}>
          Add
        </button>
      </div>
      <ul className="mt-4 space-y-1">
        {guesses.map((g, i) => (
          <li key={i} className="bg-slate-700 rounded px-3 py-1">✓ {g}</li>
        ))}
      </ul>
      <button
        className="mt-6 w-full py-3 rounded-lg bg-indigo-500 font-bold disabled:opacity-40"
        disabled={guesses.length === 0}
        onClick={() => onSubmit(guesses, "type")}
      >
        Submit {guesses.length} object{guesses.length === 1 ? "" : "s"}
      </button>
    </div>
  );
}
