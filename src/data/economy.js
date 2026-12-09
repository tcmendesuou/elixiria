// Aba Economia da Tabela Mestre (valores iniciais, para afinar em teste).
export const ECONOMY = {
  realmGoldMultiplier: (realm) => 1 + 0.25 * (realm - 1),
  mysteryBonus: 0.5, // pedido misterioso paga +50%
  mysteryChance: 0.2, // 1 em cada 5 pedidos
  mysteryFromLevel: 5,
  clientArrivalSec: 20, // próximo cliente depois de entregar
  refuseWaitSec: 30, // próximo cliente depois de dispensar
  crystalsPerMinutes: 2, // acelerar: 1 cristal a cada 2 min restantes
  prosperityGoal: 100, // pontos para encher a prosperidade do reino
  prosperityPerOrder: 6,
  maxClients: (level) => (level >= 13 ? 4 : level >= 6 ? 3 : 2),
};

export const CLIENTS = ['merlin', 'luna', 'arthur', 'morgana'];
