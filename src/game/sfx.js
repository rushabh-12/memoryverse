let ctx = null;
let muted = false;

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

function beep({ freq = 440, dur = 0.15, type = "sine", gain = 0.15 }) {
  if (muted) return;
  const ac = audio();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  osc.connect(g).connect(ac.destination);
  const now = ac.currentTime;
  osc.start(now);
  g.gain.setValueAtTime(gain, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.stop(now + dur);
}

// Short noise burst (used by the dial-up easter egg).
function noiseBurst(dur = 0.25, gain = 0.08) {
  if (muted) return;
  const ac = audio();
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.sin(i * 0.7) + (i % 7) / 7 - 0.5) * 0.8;
  const src = ac.createBufferSource();
  const g = ac.createGain();
  g.gain.value = gain;
  src.buffer = buffer;
  src.connect(g).connect(ac.destination);
  src.start();
}

export const sfx = {
  tick: () => beep({ freq: 660, dur: 0.06, type: "square", gain: 0.06 }),
  success: () => beep({ freq: 880, dur: 0.18, type: "sine", gain: 0.12 }),
  miss: () => beep({ freq: 160, dur: 0.22, type: "sawtooth", gain: 0.12 }),
  start: () => beep({ freq: 520, dur: 0.2, type: "triangle", gain: 0.12 }),
  results: () => beep({ freq: 740, dur: 0.3, type: "triangle", gain: 0.12 }),
  // two-note jingle when a tile is picked in Select mode
  pick: () => {
    beep({ freq: 740, dur: 0.08, type: "sine", gain: 0.1 });
    setTimeout(() => beep({ freq: 988, dur: 0.1, type: "sine", gain: 0.1 }), 70);
  },
  // 90's flavour
  crtClick: () => beep({ freq: 1200, dur: 0.04, type: "square", gain: 0.08 }),
  dialup: () => {
    // a few quick handshake-ish beeps + a noise burst — the iconic modem screech, abbreviated
    beep({ freq: 980, dur: 0.18, type: "square", gain: 0.06 });
    setTimeout(() => beep({ freq: 1480, dur: 0.18, type: "square", gain: 0.06 }), 180);
    setTimeout(() => beep({ freq: 640, dur: 0.22, type: "sawtooth", gain: 0.06 }), 380);
    setTimeout(() => noiseBurst(0.5, 0.05), 600);
  },
  isMuted: () => muted,
  setMuted: (m) => {
    muted = m;
    try {
      localStorage.setItem("mv_muted", m ? "1" : "0");
    } catch {}
  },
  loadMuted: () => {
    try {
      muted = localStorage.getItem("mv_muted") === "1";
    } catch {}
    return muted;
  },
};
