// Encomendas Reais: o pedido fica lacrado até aceitar, e cada etapa só aparece quando a anterior é entregue.
export const ROYAL = {
  1: {
    client: 'herborista', clientName: 'Herborista', story: 'Salvar a colheita da vila antes da seca',
    mageLevel: 7, hours: 24, gold: 1000, crystals: 30,
    steps: [
      [{ id: 'chuva', qty: 8 }, { id: 'pantano', qty: 5 }],
      [{ id: 'planta', qty: 6 }, { id: 'gelo', qty: 4 }],
      [{ id: 'centelha', qty: 4 }, { id: 'tempestade', qty: 4 }, { id: 'travesseiro', qty: 3 }],
    ],
  },
  2: {
    client: 'guardiao-da-floresta', clientName: 'Guardião da Floresta', story: 'Curar a floresta que está adoecendo',
    mageLevel: 12, hours: 48, gold: 3000, crystals: 60,
    steps: [
      [{ id: 'erva', qty: 8 }, { id: 'agua_pura', qty: 6 }, { id: 'mel', qty: 4 }],
      [{ id: 'pocao_cura', qty: 6 }, { id: 'tonico', qty: 4 }],
      [{ id: 'elixir_vital', qty: 3 }, { id: 'xarope', qty: 4 }, { id: 'abobora', qty: 3 }],
    ],
  },
  3: {
    client: 'mago-da-torre', clientName: 'Arquimago Real', story: 'Iluminar as grutas para a visita do Rei',
    mageLevel: 18, hours: 72, gold: 8000, crystals: 100,
    steps: [
      [{ id: 'luz', qty: 6 }, { id: 'lente', qty: 4 }, { id: 'espelho', qty: 3 }],
      [{ id: 'bola_cristal', qty: 4 }, { id: 'pocao_sono', qty: 4 }],
      [{ id: 'elixir_lunar', qty: 3 }, { id: 'pocao_brilho', qty: 4 }, { id: 'pocao_invis', qty: 2 }],
    ],
  },
};

// Para viajar ao próximo reino: descobertas do reino + prosperidade cheia + Encomenda Real entregue
export const TRAVEL_DISCOVERIES = { 1: 18, 2: 16 };
export const LAST_V1_REALM = 3;
