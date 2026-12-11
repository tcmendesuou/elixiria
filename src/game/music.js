// Trilha sonora: uma música em loop por área do jogo, com entrada e saída suaves.
// Para trocar ou adicionar músicas: coloque o arquivo em public/assets/music/ e registre aqui.

const TRACKS = {
  floresta: '/assets/music/floresta.mp3', // Potion Grove (mapa e partida da floresta)
  oficina: '/assets/music/oficina.mp3', // Oficina, Reino e telas iniciais
  lab: '/assets/music/lab.mp3', // Laboratório
};
const VOLUME = 0.45;
const KEY = 'elixiria_music';

let audio = null;
let current = null; // música que deveria estar tocando
let fadeTimer = null;
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();

export const musicEnabled = () => enabled;

function fade(el, to, ms, done) {
  clearInterval(fadeTimer);
  const from = el.volume;
  const steps = Math.max(1, Math.round(ms / 50));
  let i = 0;
  fadeTimer = setInterval(() => {
    i++;
    el.volume = Math.min(1, Math.max(0, from + ((to - from) * i) / steps));
    if (i >= steps) {
      clearInterval(fadeTimer);
      if (done) done();
    }
  }, 50);
}

function start(name) {
  const src = TRACKS[name];
  if (!src) return;
  if (audio && audio.dataset.name === name) {
    if (audio.paused) audio.play().catch(() => {});
    fade(audio, VOLUME, 600);
    return;
  }
  if (audio) {
    const old = audio;
    fade(old, 0, 400, () => old.pause());
  }
  audio = new Audio(src);
  audio.dataset.name = name;
  audio.loop = true;
  audio.volume = 0;
  audio.play().then(() => fade(audio, VOLUME, 900)).catch(() => {});
}

// Pede uma música (ou null para silêncio)
export function playMusic(name) {
  current = name;
  if (!enabled || !name) {
    stopMusic();
    return;
  }
  start(name);
}

export function stopMusic() {
  if (!audio) return;
  const old = audio;
  fade(old, 0, 500, () => old.pause());
}

export function setMusicEnabled(on) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* ignora */
  }
  if (on && current) start(current);
  else stopMusic();
}

// Pausa quando o jogador sai do app e volta quando ele retorna
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!audio) return;
    if (document.visibilityState === 'hidden') audio.pause();
    else if (enabled && current && audio.dataset.name === current) audio.play().catch(() => {});
  });
}
