// Aba Estações da planilha. Nível 0 = ainda não construída.
// "at" = reino*10 + nível da Oficina em que o nível da estação libera (21 = Oficina R2·nv1).
// Quem já passou daquele ponto (ex.: reino 3) continua podendo construir.
export const STATIONS = {
  caldeirao: {
    pt: 'Caldeirão', en: 'Cauldron',
    levels: [
      null,
      { cost: 0, queues: 1, batch: 10, speed: 1.0, at: 11 },
      { cost: 4500, queues: 2, batch: 15, speed: 1.1, at: 12 }, // Oficina 2 do reino 1
      { cost: 12000, queues: 3, batch: 20, speed: 1.2, at: 13 }, // Oficina 3 do reino 1
    ],
  },
  estufa: {
    pt: 'Estufa', en: 'Greenhouse',
    levels: [
      null,
      { cost: 1800, queues: 1, batch: 10, speed: 1.0, at: 12 },
      { cost: 9000, queues: 2, batch: 15, speed: 1.1, at: 22 },
      { cost: 36000, queues: 3, batch: 20, speed: 1.2, at: 32 },
    ],
  },
  alambique: {
    pt: 'Alambique', en: 'Alembic',
    levels: [
      null,
      { cost: 7500, queues: 1, batch: 10, speed: 1.0, at: 21 },
      { cost: 27000, queues: 2, batch: 15, speed: 1.1, at: 23 },
      { cost: 60000, queues: 3, batch: 20, speed: 1.2, at: 33 },
    ],
  },
  forja: {
    pt: 'Forja', en: 'Forge',
    levels: [null, { cost: 0, queues: 1, batch: 10, speed: 1.0, at: 99 }], // v1.1
  },
};

export const STATION_ORDER = ['caldeirao', 'estufa', 'alambique', 'forja'];
