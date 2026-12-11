// Aba Encomendas Reais e Reinos da Tabela Mestre.
export const ROYAL = {
  1: {
    client: 'herborista', clientName: 'Herborista', story: 'Salvar a colheita da vila antes da seca',
    mageLevel: 7, hours: 24, gold: 1000, crystals: 30,
    steps: [
      [{ id: 'chuva', qty: 5 }, { id: 'lama', qty: 3 }],
      [{ id: 'planta', qty: 3 }],
      [{ id: 'centelha', qty: 2 }, { id: 'tempestade', qty: 2 }],
    ],
  },
  2: {
    client: 'guardiao-da-floresta', clientName: 'Guardião da Floresta', story: 'Curar a floresta que está adoecendo',
    mageLevel: 12, hours: 48, gold: 3000, crystals: 60,
    steps: [
      [{ id: 'erva', qty: 4 }, { id: 'agua_pura', qty: 3 }],
      [{ id: 'pocao_cura', qty: 3 }],
      [{ id: 'elixir_vital', qty: 1 }, { id: 'tonico', qty: 2 }],
    ],
  },
  3: {
    client: 'mago-da-torre', clientName: 'Arquimago Real', story: 'Iluminar as grutas para a visita do Rei',
    mageLevel: 18, hours: 72, gold: 8000, crystals: 100,
    steps: [
      [{ id: 'luz', qty: 3 }, { id: 'lente', qty: 2 }],
      [{ id: 'bola_cristal', qty: 2 }],
      [{ id: 'elixir_lunar', qty: 1 }, { id: 'pocao_brilho', qty: 2 }],
    ],
  },
};

// Para viajar ao próximo reino: descobertas do reino + prosperidade cheia + Encomenda Real entregue
export const TRAVEL_DISCOVERIES = { 1: 18, 2: 16 };
export const LAST_V1_REALM = 3;
