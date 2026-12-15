// Textos do jogo. Por enquanto só português; o inglês entra aqui depois,
// com as mesmas chaves, e o jogo troca pelo idioma escolhido.
import pt from './pt.js';

const LANGS = { pt };
let current = 'pt';

export function setLang(lang) {
  if (LANGS[lang]) current = lang;
}

export function t(key, vars = {}) {
  let s = LANGS[current][key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}

export function itemName(item) {
  return current === 'en' ? item.en : item.pt;
}
