// Efeitos sonoros gerados na hora (Web Audio): não precisam de arquivo e funcionam no celular.
// Quando as músicas/sons de verdade chegarem, dá para trocar cada função por um arquivo.

const KEY = 'elixiria_sfx';
let ctx = null;
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();

export const sfxEnabled = () => enabled;
export function setSfxEnabled(on) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* ignora */
  }
}

// O navegador só libera o som depois de um toque do jogador
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

function tone(freq, dur = 0.12, { type = 'sine', vol = 0.18, slide = null, delay = 0 } = {}) {
  if (!enabled || !ctx) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(dur = 0.2, { vol = 0.15, freq = 800, delay = 0 } = {}) {
  if (!enabled || !ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t0);
}

const NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319]; // escala que sobe a cada combo

export const sfx = {
  swap: () => tone(420, 0.09, { type: 'triangle', vol: 0.12, slide: 620 }),
  invalid: () => {
    tone(220, 0.09, { type: 'square', vol: 0.06 });
    tone(180, 0.12, { type: 'square', vol: 0.06, delay: 0.09 });
  },
  // Peças estourando: mais agudo a cada cascata
  pop: (step = 0) => {
    const n = NOTES[Math.min(step, NOTES.length - 1)];
    tone(n, 0.14, { type: 'sine', vol: 0.2 });
    tone(n * 2, 0.08, { type: 'triangle', vol: 0.06, delay: 0.02 });
  },
  special: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.12, { type: 'triangle', vol: 0.12, delay: i * 0.05 })),
  boom: () => {
    tone(140, 0.35, { type: 'sine', vol: 0.3, slide: 50 });
    noise(0.3, { vol: 0.18, freq: 1200 });
  },
  crack: () => noise(0.12, { vol: 0.12, freq: 2500 }),
  magic: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.1, { type: 'sine', vol: 0.1, delay: i * 0.04 })),
  shuffle: () => [400, 500, 600, 700, 800].forEach((f, i) => tone(f, 0.06, { type: 'triangle', vol: 0.08, delay: i * 0.04 })),
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.16, delay: i * 0.11 })),
  lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, 0.25, { type: 'sine', vol: 0.14, delay: i * 0.14 })),
  tap: () => tone(660, 0.05, { type: 'sine', vol: 0.08 }),
};

// Vibração curta (celular)
export function buzz(ms = 15) {
  if (enabled && navigator.vibrate) navigator.vibrate(ms);
}
