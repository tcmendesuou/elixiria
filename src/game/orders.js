import { levelFromXp } from '../data/levels.js';
import { ITEMS } from '../data/items.js';
import { discoverableNow } from '../data/recipes.js';
import { ECONOMY } from '../data/economy.js';
import { clientsFor } from '../data/clients.js';
import { oficinaLevel, oficinaCfg } from '../data/oficina.js';
import { wardrobeBonus } from '../data/wardrobe.js';

const rand = (n) => Math.floor(Math.random() * n);

// Escolhe quem chega na bancada: gente do reino atual, mais chique conforme a Oficina cresce.
// Evita repetir quem já está no balcão e dá preferência ao tier mais alto liberado.
export function pickClient(state) {
  const stage = oficinaLevel(state);
  const busy = new Set(state.clients.map((c) => c.client));
  let pool = clientsFor(state.realm, stage).filter((c) => !busy.has(c.id));
  if (!pool.length) pool = clientsFor(state.realm, stage);
  const top = pool.filter((c) => c.tier === stage);
  const from = top.length && Math.random() < 0.6 ? top : pool;
  return from[rand(from.length)].id;
}

// Cria um pedido novo a partir do que o jogador já sabe fazer.
export function makeOrder(state, level) {
  const client = pickClient(state);
  const id = `o${Date.now()}${rand(1000)}`;

  // Primeiro pedido do jogo: sempre 2 Lama (a carta do mestre ensina)
  if (state.ordersServed === 0 && !state.clients.some((c) => c.items.some((i) => i.id === 'lama'))) {
    return { id, client, items: [{ id: 'lama', qty: 2 }], mystery: false };
  }

  const built = Object.entries(state.stations).filter(([, l]) => l > 0).map(([k]) => k);
  const known = ITEMS.filter(
    (it) => state.discovered.includes(it.id) && (it.type === 'fusao' || it.type === 'processo') && it.realm <= state.realm && built.includes(it.station)
  );

  // Pedido misterioso: um item que está a 1 mistura de distância
  if (level >= ECONOMY.mysteryFromLevel && Math.random() < ECONOMY.mysteryChance) {
    const options = discoverableNow(state.discovered, state.realm, built).filter((it) => built.includes(it.station));
    if (options.length) {
      const pick = options[rand(options.length)];
      return { id, client, items: [{ id: pick.id, qty: 1 }], mystery: true };
    }
  }

  if (!known.length) {
    const options = discoverableNow(state.discovered, state.realm, built).filter((it) => built.includes(it.station));
    const pick = options.length ? options[rand(options.length)] : ITEMS.find((it) => it.id === 'lama');
    return { id, client, items: [{ id: pick.id, qty: 1 }], mystery: false };
  }

  // Quantos itens diferentes e quantas unidades crescem com o nível
  const kinds = Math.min(known.length, level < 3 ? 1 : level < 8 ? 1 + rand(2) : 1 + rand(3));
  const pool = [...known].sort(() => Math.random() - 0.5).slice(0, kinds);
  const items = pool.map((it) => ({ id: it.id, qty: 1 + rand(level < 5 ? 2 : 3) }));
  return { id, client, items, mystery: false };
}

// Ouro do pedido: valor dos itens x reino x nível do cliente (Oficina) x misterioso
export function orderGold(order, ITEM, state) {
  const base = order.items.reduce((s, i) => s + (ITEM[i.id].value || 10) * i.qty, 0);
  // Cada nível do mago acima do 1 soma +6% no valor dos pedidos
  const mageBonus = 1 + 0.06 * (levelFromXp(state.xp || 0) - 1);
  const mult = ECONOMY.realmGoldMultiplier(state.realm) * oficinaCfg(state).mult * mageBonus * (1 + wardrobeBonus(state).gold) * (order.mystery ? 1 + ECONOMY.mysteryBonus : 1);
  return Math.round(base * mult);
}

export function missingFor(order, inventory) {
  return order.items
    .map((i) => ({ id: i.id, qty: i.qty, have: inventory[i.id] || 0 }))
    .filter((i) => i.have < i.qty);
}
