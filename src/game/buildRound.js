const JITTER = 4; // +/- percent within a slot
const clamp = (v) => Math.max(0, Math.min(100, v));

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function jitter(base, rng) {
  return clamp(base + (rng() * 2 - 1) * JITTER);
}

// Flatten a theme's slots into a single list of {x,y}.
function allSlots(theme) {
  return Object.values(theme.slots || {}).flat();
}

export function buildRound(theme, count, rng = Math.random) {
  const slots = allSlots(theme);
  const n = Math.min(count, theme.objects.length, slots.length);

  const pickedObjects = shuffle(theme.objects, rng).slice(0, n);
  const pickedSlots = shuffle(slots.map((s, i) => ({ ...s, i })), rng).slice(0, n);

  const objects = pickedObjects.map((o, idx) => {
    const slot = pickedSlots[idx];
    return {
      ...o,
      x: jitter(slot.x, rng),
      y: jitter(slot.y, rng),
      slotIndex: slot.i,
    };
  });

  return { themeId: theme.id, objects };
}
