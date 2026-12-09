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

// O que cada nível libera (aba Nível do mago)
export const LEVEL_UNLOCKS = {
  2: 'Floresta: setores do reino 1',
  3: 'Estufa à venda na Oficina',
  4: 'Oráculo e Febre da Loja',
  5: 'Caldeirão nível 2 e pedidos misteriosos',
  6: 'Missões diárias e 4º cliente no balcão',
  7: 'Encomenda Real do reino 1',
  8: 'Alambique (reino 2) e Estufa nível 2',
  9: 'Novas roupas na loja do mago',
  10: 'Caldeirão nível 3',
  11: 'Alambique nível 2',
  12: 'Encomenda Real do reino 2',
  13: '5º cliente no balcão',
  14: 'Estufa nível 3',
  15: 'Novas roupas na loja do mago',
  16: 'Alambique nível 3',
  17: 'Baús raros mais frequentes na floresta',
  18: 'Encomenda Real do reino 3',
  19: 'Pedidos especiais com prazo e bônus',
  20: 'Título de Arquimago e roupa exclusiva',
};
