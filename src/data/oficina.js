// Evolução da Oficina: 3 níveis por reino (planilha "Elixiria — Mapa de evolução", aba Oficina).
// O nível da Oficina define o tipo de cliente (1 simples, 2 intermediário, 3 nobre/realeza),
// quantos clientes cabem no balcão e quais estações podem ser construídas.
// Para reformar: nível do mago + pedidos entregues neste nível (prosperidade) + ouro.
export const OFICINA = {
  1: [
    { level: 1, clients: 3, mult: 1 },
    { level: 2, mage: 3, orders: 30, gold: 1500, clients: 3, mult: 1.25 },
    { level: 3, mage: 5, orders: 60, gold: 4500, clients: 4, mult: 1.5 },
  ],
  2: [
    { level: 1, clients: 4, mult: 1 },
    { level: 2, mage: 9, orders: 40, gold: 12000, clients: 4, mult: 1.25 },
    { level: 3, mage: 12, orders: 80, gold: 24000, clients: 5, mult: 1.5 },
  ],
  3: [
    { level: 1, clients: 5, mult: 1 },
    { level: 2, mage: 16, orders: 50, gold: 45000, clients: 5, mult: 1.25 },
    { level: 3, mage: 19, orders: 100, gold: 75000, clients: 5, mult: 1.5 },
  ],
};

export const OFICINA_MAX = 3;

export const oficinaLevel = (state) => state.oficina?.level || 1;
export const oficinaCfg = (state) => OFICINA[state.realm]?.[oficinaLevel(state) - 1] || OFICINA[1][0];
export const nextOficinaCfg = (state) => OFICINA[state.realm]?.[oficinaLevel(state)] || null;

// Posição na progressão (reino + nível da Oficina) para comparar requisitos: R2·nv1 = 21
export const oficinaKey = (state) => state.realm * 10 + oficinaLevel(state);
export const keyLabel = (k) => `nível ${k % 10} (reino ${Math.floor(k / 10)})`;

// Requisitos da próxima reforma
export function reformStatus(state, mageLevel) {
  const next = nextOficinaCfg(state);
  if (!next) return null;
  const orders = state.oficina?.orders || 0;
  return {
    next,
    mage: { ok: mageLevel >= next.mage, have: mageLevel, need: next.mage },
    orders: { ok: orders >= next.orders, have: Math.min(orders, next.orders), need: next.orders },
    gold: { ok: state.gold >= next.gold, have: state.gold, need: next.gold },
    ready: mageLevel >= next.mage && orders >= next.orders && state.gold >= next.gold,
  };
}
