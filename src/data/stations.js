// Aba Estações da Tabela Mestre. Nível 0 = ainda não construída.
export const STATIONS = {
  caldeirao: {
    pt: 'Caldeirão', en: 'Cauldron',
    levels: [
      null,
      { cost: 0, queues: 1, batch: 10, speed: 1.0 },
      { cost: 1500, queues: 2, batch: 15, speed: 1.1, mageLevel: 5 },
      { cost: 8000, queues: 3, batch: 20, speed: 1.2, mageLevel: 10 },
    ],
    unlock: { realm: 1, mageLevel: 1 },
  },
  estufa: {
    pt: 'Estufa', en: 'Greenhouse',
    levels: [
      null,
      { cost: 600, queues: 1, batch: 10, speed: 1.0 },
      { cost: 3000, queues: 2, batch: 15, speed: 1.1, mageLevel: 8 },
      { cost: 12000, queues: 3, batch: 20, speed: 1.2, mageLevel: 14 },
    ],
    unlock: { realm: 1, mageLevel: 3 },
  },
  alambique: {
    pt: 'Alambique', en: 'Alembic',
    levels: [
      null,
      { cost: 2500, queues: 1, batch: 10, speed: 1.0 },
      { cost: 9000, queues: 2, batch: 15, speed: 1.1, mageLevel: 11 },
      { cost: 20000, queues: 3, batch: 20, speed: 1.2, mageLevel: 16 },
    ],
    unlock: { realm: 2, mageLevel: 8 },
  },
  forja: {
    pt: 'Forja', en: 'Forge',
    levels: [null],
    unlock: { realm: 5, mageLevel: 99 }, // v1.1
  },
};

export const STATION_ORDER = ['caldeirao', 'estufa', 'alambique', 'forja'];
