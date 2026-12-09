import { ITEMS } from './items.js';

export const ITEM = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
export const BASE_IDS = ITEMS.filter((it) => it.type === 'base').map((it) => it.id);

const fusionKey = (a, b) => 'f:' + [a, b].sort().join('+');
const processKey = (a, station) => 'p:' + a + '@' + station;

// Índice de receitas: combinação → item que nasce
const INDEX = {};
for (const it of ITEMS) {
  if (it.type === 'fusao') INDEX[fusionKey(it.a, it.b)] = it.id;
  if (it.type === 'processo') INDEX[processKey(it.a, it.via)] = it.id;
}

export function findFusion(a, b) {
  return INDEX[fusionKey(a, b)] || null;
}

export function findProcess(a, station) {
  return INDEX[processKey(a, station)] || null;
}

// Ingredientes que a produção gasta (base não conta)
export function ingredientsOf(id) {
  const it = ITEM[id];
  if (!it) return [];
  const list = it.type === 'fusao' ? [it.a, it.b] : it.type === 'processo' ? [it.a] : [];
  return list.filter((x) => ITEM[x].type !== 'base');
}

// Receitas que o jogador já consegue fazer mas ainda não descobriu
export function discoverableNow(discovered, realm, builtStations) {
  const known = new Set(discovered);
  return ITEMS.filter((it) => {
    if (known.has(it.id) || it.realm > realm) return false;
    if (it.type === 'fusao') return known.has(it.a) && known.has(it.b);
    if (it.type === 'processo') return known.has(it.a) && builtStations.includes(it.via);
    return false;
  });
}
