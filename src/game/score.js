const WRONG_PENALTY = 2;
const CORRECT_POINTS = 10;

export function scoreRound(roundObjects, guesses, mode) {
  const ids = roundObjects.map((o) => o.id);
  let correct = [];
  let wrong = [];

  if (mode === "select") {
    const seen = new Set();
    for (const g of guesses) {
      if (seen.has(g)) continue;
      seen.add(g);
      if (ids.includes(g)) correct.push(g);
      else wrong.push(g);
    }
  } else {
    ({ correct, wrong } = matchTyped(roundObjects, guesses));
  }

  const missed = ids.filter((id) => !correct.includes(id));
  const accuracy = Math.round((correct.length / ids.length) * 100);
  const score = Math.max(0, correct.length * CORRECT_POINTS - wrong.length * WRONG_PENALTY);

  return { correct, missed, wrong, accuracy, score };
}

function normalize(s) {
  return s.trim().toLowerCase();
}

function singularize(s) {
  return s.endsWith("s") ? s.slice(0, -1) : s;
}

function matchTyped(roundObjects, guesses) {
  // Build a lookup from every accepted spelling -> object id.
  const lookup = new Map();
  for (const o of roundObjects) {
    const forms = [o.id, o.label, ...(o.synonyms || [])];
    for (const f of forms) {
      const n = normalize(f);
      lookup.set(n, o.id);
      lookup.set(singularize(n), o.id);
    }
  }

  const correctSet = new Set();
  const wrong = [];
  for (const raw of guesses) {
    const n = normalize(raw);
    if (n === "") continue;
    const id = lookup.get(n) ?? lookup.get(singularize(n));
    if (id) correctSet.add(id);
    else wrong.push(raw);
  }
  return { correct: [...correctSet], wrong };
}
