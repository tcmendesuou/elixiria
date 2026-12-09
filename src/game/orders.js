import { ITEMS } from '../data/items.js';
import { discoverableNow } from '../data/recipes.js';
import { ECONOMY, CLIENTS } from '../data/economy.js';

const rand = (n) => Math.floor(Math.random() * n);

// Cria um pedido novo a partir do que o jogador já sabe fazer.
export function makeOrder(state, level) {
  const client = CLIENTS[(state.ordersServed + state.clients.length) % CLIENTS.length];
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

export function orderGold(order, ITEM, realm) {
  const base = order.items.reduce((s, i) => s + (ITEM[i.id].value || 10) * i.qty, 0);
  const mult = ECONOMY.realmGoldMultiplier(realm) * (order.mystery ? 1 + ECONOMY.mysteryBonus : 1);
  return Math.round(base * mult);
}

export function missingFor(order, inventory) {
  return order.items
    .map((i) => ({ id: i.id, qty: i.qty, have: inventory[i.id] || 0 }))
    .filter((i) => i.have < i.qty);
}
