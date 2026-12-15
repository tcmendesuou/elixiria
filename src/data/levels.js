// Aba Nível do mago da Tabela Mestre: XP acumulado para chegar em cada nível.
export const LEVEL_XP = [0, 0, 100, 240, 420, 670, 1000, 1450, 2060, 2880, 3980, 5470, 7480, 10190, 13850, 18800, 25480, 34500, 46670, 63100, 85280];

export const MAX_LEVEL = 20;

export function levelFromXp(xp) {
  let lvl = 1;
  for (let n = 2; n <= MAX_LEVEL; n++) if (xp >= LEVEL_XP[n]) lvl = n;
  return lvl;
}

// XP de cada ação (aba Nível do mago, linha de baixo)
export const XP_RULES = {
  discovery: (realm) => 10 * realm,
  order: (gold) => Math.round(gold / 10),
  sectorFirstWin: (realm) => 20 * realm,
  royalStep: (realm) => 100 * realm,
};

// O que cada nível libera (aba Mago da planilha). Estações e clientes agora vêm da Oficina.
export const LEVEL_UNLOCKS = {
  2: 'Floresta',
  3: 'Reforma da Oficina (nível 2)',
  4: 'Oráculo e Febre da Loja',
  5: 'Pedidos misteriosos e reforma da Oficina (nível 3)',
  6: 'Missões diárias',
  7: 'Encomenda Real do reino 1',
  9: 'Reforma da Oficina (reino 2, nível 2)',
  12: 'Encomenda Real do reino 2 e reforma da Oficina (reino 2, nível 3)',
  16: 'Reforma da Oficina (reino 3, nível 2)',
  18: 'Encomenda Real do reino 3',
  19: 'Reforma da Oficina (reino 3, nível 3)',
};
