// Per-theme background music (HTML <audio>, best-effort files) + synthesized
// per-theme ambient (Web Audio). Music starts on the first user gesture.

const TRACKS = {
  scifi: "/audio/scifi-loop.mp3",
  nineties: "/audio/nineties-loop.mp3",
};

let els = {};            // themeId -> HTMLAudioElement (lazily created)
let currentTheme = "scifi";
let musicMuted = false;

let ambientCtx = null;
let ambientNodes = null;

function getEl(theme) {
  if (!els[theme]) {
    const el = new Audio(TRACKS[theme]);
    el.loop = true;
    el.volume = 0.4;
    el.preload = "auto";
    els[theme] = el;
  }
  return els[theme];
}

function stopAllMusicEls() {
  Object.values(els).forEach((el) => { try { el.pause(); } catch {} });
}

function startAmbient(theme) {
  if (musicMuted) return;
  try {
    if (!ambientCtx) ambientCtx = new (window.AudioContext || window.webkitAudioContext)();
    stopAmbient();
    const g = ambientCtx.createGain();
    g.gain.value = 0.05;
    g.connect(ambientCtx.destination);

    if (theme === "nineties") {
      // TV-static hum: low-gain filtered white noise
      const buffer = ambientCtx.createBuffer(1, ambientCtx.sampleRate * 2, ambientCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ambientCtx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const lp = ambientCtx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1800;
      g.gain.value = 0.03;
      src.connect(lp).connect(g);
      src.start();
      ambientNodes = { stop: () => { try { src.stop(); } catch {} } };
    } else {
      // Sci-fi space hum: two detuned low sines
      const o1 = ambientCtx.createOscillator();
      const o2 = ambientCtx.createOscillator();
      o1.type = "sine"; o1.frequency.value = 70;
      o2.type = "sine"; o2.frequency.value = 104;
      o1.connect(g); o2.connect(g);
      o1.start(); o2.start();
      ambientNodes = { stop: () => { try { o1.stop(); o2.stop(); } catch {} } };
    }
  } catch { /* ignore */ }
}

function stopAmbient() {
  if (ambientNodes) { ambientNodes.stop(); ambientNodes = null; }
}

export const music = {
  setTheme(theme) {
    if (theme && theme !== currentTheme) {
      currentTheme = theme;
    }
  },
  playMusic(theme) {
    if (theme) currentTheme = theme;
    stopAmbient();
    if (musicMuted) return;
    stopAllMusicEls();
    const el = getEl(currentTheme);
    el.play().catch(() => { /* autoplay blocked or file missing — silent */ });
  },
  duckToAmbient(theme) {
    if (theme) currentTheme = theme;
    stopAllMusicEls();
    startAmbient(currentTheme);
  },
  stopAll() {
    stopAllMusicEls();
    stopAmbient();
  },
  isMuted: () => musicMuted,
  setMuted(m) {
    musicMuted = m;
    try { localStorage.setItem("mv_music_muted", m ? "1" : "0"); } catch {}
    if (m) this.stopAll();
  },
  loadMuted() {
    try { musicMuted = localStorage.getItem("mv_music_muted") === "1"; } catch {}
    return musicMuted;
  },
};
