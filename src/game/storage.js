// Salvamento local. No navegador usa localStorage; quando virar app,
// trocamos por @capacitor/preferences aqui dentro, sem mexer no resto do jogo.
const KEY = 'elixiria_save_v1';

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeSave(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* sem espaço ou modo privado: ignora */
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignora */
  }
}
