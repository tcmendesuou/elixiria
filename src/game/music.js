// Trilha sonora por área do jogo.
// Cada área tem uma lista de músicas que tocam UMA DEPOIS DA OUTRA (quando acaba, entra a próxima).
// Ao trocar de área: a música atual some (fade out) e só depois a nova entra (fade in).
// Para adicionar músicas: coloque o arquivo em public/assets/music/ e inclua na lista da área.

const PLAYLISTS = {
  base: ['/assets/music/oficina.mp3', '/assets/music/lab.mp3'], // Oficina, Lab, Reino e telas iniciais
  floresta: ['/assets/music/floresta.mp3'], // mapa e partida da floresta (Potion Grove)
};
const VOLUME = 0.45;
const FADE_OUT_MS = 700;
const FADE_IN_MS = 1000;
const KEY = 'elixiria_music';

let audio = null; // o único <audio> tocando
let area = null; // área atual
let wanted = null; // área pedida pelo jogo
const index = {}; // posição de cada lista
let enabled = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();

export const musicEnabled = () => enabled;

// Fade com cronômetro próprio para cada música (uma não atrapalha a outra)
function fade(el, to, ms, done) {
  clearInterval(el._fade);
  const from = el.volume;
  const steps = Math.max(1, Math.round(ms / 40));
  let i = 0;
  el._fade = setInterval(() => {
    i++;
    el.volume = Math.min(1, Math.max(0, from + ((to - from) * i) / steps));
    if (i >= steps) {
      clearInterval(el._fade);
      if (done) done();
    }
  }, 40);
}

function stopCurrent(then) {
  const old = audio;
  audio = null;
  area = null;
  if (!old) {
    if (then) then();
    return;
  }
  old.onended = null;
  fade(old, 0, FADE_OUT_MS, () => {
    old.pause();
    old.src = '';
    if (then) then();
  });
}

function playTrack(name) {
  const list = PLAYLISTS[name];
  if (!list) return;
  const i = (index[name] || 0) % list.length;
  const el = new Audio(list[i]);
  el.volume = 0;
  el.loop = list.length === 1; // lista com uma música só fica em loop
  el.onended = () => {
    // Acabou: próxima da lista
    index[name] = (i + 1) % list.length;
    if (audio === el && area === name) {
      audio = null;
      playTrack(name);
    }
  };
  audio = el;
  area = name;
  el.play().then(() => fade(el, VOLUME, FADE_IN_MS)).catch(() => {});
}

// O jogo pede a área (ou null para silêncio)
export function playMusic(name) {
  wanted = name;
  if (!enabled || !name) {
    stopCurrent();
    return;
  }
  if (area === name && audio) {
    if (audio.paused) audio.play().catch(() => {});
    return;
  }
  // Primeiro some a música atual, depois entra a nova
  stopCurrent(() => {
    if (wanted === name && enabled && !audio) playTrack(name);
  });
}

export function stopMusic() {
  stopCurrent();
}

export function setMusicEnabled(on) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* ignora */
  }
  if (on && wanted) playMusic(wanted);
  else stopCurrent();
}

// Pausa quando o jogador sai do app e volta quando ele retorna
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!audio) return;
    if (document.visibilityState === 'hidden') audio.pause();
    else if (enabled) audio.play().catch(() => {});
  });
}
