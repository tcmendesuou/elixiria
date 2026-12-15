// Aba Floresta da Tabela Mestre: 15 setores por reino.
const BASE_SECTORS = [
  {"realm": 1, "sector": 1, "goal": {"type": "collect", "target": 13, "chest": false}, "moves": 20, "obstacle": "Musgo", "drops": ["semente", "orvalho", "penugem"], "chestReward": false, "page": "lama", "freeLife": true, "royal": false},
  {"realm": 1, "sector": 2, "goal": {"type": "blocks", "target": 10, "chest": false}, "moves": 21, "obstacle": "Terra batida", "drops": ["semente", "orvalho", "penugem"], "chestReward": false, "page": "vapor", "freeLife": true, "royal": false},
  {"realm": 1, "sector": 3, "goal": {"type": "blocks", "target": 11, "chest": false}, "moves": 21, "obstacle": "Musgo", "drops": ["semente", "orvalho", "penugem"], "chestReward": false, "page": "lava", "freeLife": true, "royal": false},
  {"realm": 1, "sector": 4, "goal": {"type": "collect", "target": 16, "chest": false}, "moves": 22, "obstacle": "Terra batida", "drops": ["semente", "orvalho", "penugem"], "chestReward": true, "page": "poeira", "freeLife": false, "royal": false},
  {"realm": 1, "sector": 5, "goal": {"type": "blocks", "target": 17, "chest": true}, "moves": 23, "obstacle": "Musgo", "drops": ["semente", "orvalho", "penugem"], "chestReward": true, "page": "brisa", "freeLife": false, "royal": true},
  {"realm": 1, "sector": 6, "goal": {"type": "blocks", "target": 14, "chest": false}, "moves": 24, "obstacle": "Terra batida", "drops": ["semente", "orvalho", "penugem"], "chestReward": false, "page": "energia", "freeLife": false, "royal": false},
  {"realm": 1, "sector": 7, "goal": {"type": "collect", "target": 19, "chest": false}, "moves": 24, "obstacle": "Musgo", "drops": ["semente", "orvalho", "penugem"], "chestReward": false, "page": "nuvem", "freeLife": false, "royal": false},
  {"realm": 1, "sector": 8, "goal": {"type": "blocks", "target": 16, "chest": false}, "moves": 25, "obstacle": "Terra batida", "drops": ["semente", "orvalho", "penugem", "pedra", "areia"], "chestReward": true, "page": "chuva", "freeLife": false, "royal": false},
  {"realm": 1, "sector": 9, "goal": {"type": "blocks", "target": 17, "chest": false}, "moves": 26, "obstacle": "Musgo", "drops": ["semente", "orvalho", "penugem", "pedra", "areia"], "chestReward": false, "page": "pedra", "freeLife": false, "royal": false},
  {"realm": 1, "sector": 10, "goal": {"type": "blocks", "target": 22, "chest": true}, "moves": 26, "obstacle": "Terra batida", "drops": ["semente", "orvalho", "penugem", "pedra", "areia"], "chestReward": true, "page": "areia", "freeLife": false, "royal": true},
  {"realm": 1, "sector": 11, "goal": {"type": "blocks", "target": 19, "chest": false}, "moves": 27, "obstacle": "Musgo", "drops": ["semente", "orvalho", "penugem", "pedra", "areia"], "chestReward": false, "page": "pantano", "freeLife": false, "royal": false},
  {"realm": 1, "sector": 12, "goal": {"type": "blocks", "target": 20, "chest": false}, "moves": 28, "obstacle": "Terra batida", "drops": ["semente", "orvalho", "penugem", "pedra", "areia"], "chestReward": true, "page": "tempestade", "freeLife": false, "royal": false},
  {"realm": 1, "sector": 13, "goal": {"type": "collect", "target": 25, "chest": false}, "moves": 29, "obstacle": "Musgo", "drops": ["semente", "orvalho", "penugem", "pedra", "areia"], "chestReward": false, "page": "gelo", "freeLife": false, "royal": false},
  {"realm": 1, "sector": 14, "goal": {"type": "blocks", "target": 22, "chest": false}, "moves": 29, "obstacle": "Terra batida", "drops": ["semente", "orvalho", "penugem", "pedra", "areia"], "chestReward": false, "page": "travesseiro", "freeLife": false, "royal": false},
  {"realm": 1, "sector": 15, "goal": {"type": "blocks", "target": 27, "chest": true}, "moves": 30, "obstacle": "Musgo", "drops": ["semente", "orvalho", "penugem", "pedra", "areia"], "chestReward": true, "page": "centelha", "freeLife": false, "royal": true},
  {"realm": 2, "sector": 1, "goal": {"type": "collect", "target": 13, "chest": false}, "moves": 20, "obstacle": "Raiz", "drops": ["cogumelo", "flor_lunar", "raiz"], "chestReward": false, "page": "arvore", "freeLife": true, "royal": false},
  {"realm": 2, "sector": 2, "goal": {"type": "blocks", "target": 10, "chest": false}, "moves": 21, "obstacle": "Casca de árvore", "drops": ["cogumelo", "flor_lunar", "raiz"], "chestReward": false, "page": "erva", "freeLife": true, "royal": false},
  {"realm": 2, "sector": 3, "goal": {"type": "blocks", "target": 11, "chest": false}, "moves": 21, "obstacle": "Raiz", "drops": ["cogumelo", "flor_lunar", "raiz"], "chestReward": false, "page": "cogu_brilho", "freeLife": true, "royal": false},
  {"realm": 2, "sector": 4, "goal": {"type": "collect", "target": 16, "chest": false}, "moves": 22, "obstacle": "Casca de árvore", "drops": ["cogumelo", "flor_lunar", "raiz"], "chestReward": true, "page": "mel", "freeLife": false, "royal": false},
  {"realm": 2, "sector": 5, "goal": {"type": "blocks", "target": 17, "chest": true}, "moves": 23, "obstacle": "Raiz", "drops": ["cogumelo", "flor_lunar", "raiz"], "chestReward": true, "page": "abobora", "freeLife": false, "royal": true},
  {"realm": 2, "sector": 6, "goal": {"type": "blocks", "target": 14, "chest": false}, "moves": 24, "obstacle": "Casca de árvore", "drops": ["cogumelo", "flor_lunar", "raiz"], "chestReward": false, "page": "cinzas", "freeLife": false, "royal": false},
  {"realm": 2, "sector": 7, "goal": {"type": "collect", "target": 19, "chest": false}, "moves": 24, "obstacle": "Raiz", "drops": ["cogumelo", "flor_lunar", "raiz"], "chestReward": false, "page": "adubo", "freeLife": false, "royal": false},
  {"realm": 2, "sector": 8, "goal": {"type": "blocks", "target": 16, "chest": false}, "moves": 25, "obstacle": "Casca de árvore", "drops": ["cogumelo", "flor_lunar", "raiz", "frasco", "planta"], "chestReward": true, "page": "frasco", "freeLife": false, "royal": false},
  {"realm": 2, "sector": 9, "goal": {"type": "blocks", "target": 17, "chest": false}, "moves": 26, "obstacle": "Raiz", "drops": ["cogumelo", "flor_lunar", "raiz", "frasco", "planta"], "chestReward": false, "page": "agua_pura", "freeLife": false, "royal": false},
  {"realm": 2, "sector": 10, "goal": {"type": "blocks", "target": 22, "chest": true}, "moves": 26, "obstacle": "Casca de árvore", "drops": ["cogumelo", "flor_lunar", "raiz", "frasco", "planta"], "chestReward": true, "page": "ess_floral", "freeLife": false, "royal": true},
  {"realm": 2, "sector": 11, "goal": {"type": "blocks", "target": 19, "chest": false}, "moves": 27, "obstacle": "Raiz", "drops": ["cogumelo", "flor_lunar", "raiz", "frasco", "planta"], "chestReward": false, "page": "oleo_raiz", "freeLife": false, "royal": false},
  {"realm": 2, "sector": 12, "goal": {"type": "blocks", "target": 20, "chest": false}, "moves": 28, "obstacle": "Casca de árvore", "drops": ["cogumelo", "flor_lunar", "raiz", "frasco", "planta"], "chestReward": true, "page": "xarope", "freeLife": false, "royal": false},
  {"realm": 2, "sector": 13, "goal": {"type": "collect", "target": 25, "chest": false}, "moves": 29, "obstacle": "Raiz", "drops": ["cogumelo", "flor_lunar", "raiz", "frasco", "planta"], "chestReward": false, "page": "tonico", "freeLife": false, "royal": false},
  {"realm": 2, "sector": 14, "goal": {"type": "blocks", "target": 22, "chest": false}, "moves": 29, "obstacle": "Casca de árvore", "drops": ["cogumelo", "flor_lunar", "raiz", "frasco", "planta"], "chestReward": false, "page": "pocao_basica", "freeLife": false, "royal": false},
  {"realm": 2, "sector": 15, "goal": {"type": "blocks", "target": 27, "chest": true}, "moves": 30, "obstacle": "Raiz", "drops": ["cogumelo", "flor_lunar", "raiz", "frasco", "planta"], "chestReward": true, "page": "pocao_cura", "freeLife": false, "royal": true},
  {"realm": 3, "sector": 1, "goal": {"type": "collect", "target": 13, "chest": false}, "moves": 20, "obstacle": "Gelo", "drops": ["cristal", "po_estelar", "perola"], "chestReward": false, "page": "rubi", "freeLife": true, "royal": false},
  {"realm": 3, "sector": 2, "goal": {"type": "blocks", "target": 10, "chest": false}, "moves": 21, "obstacle": "Rocha de cristal", "drops": ["cristal", "po_estelar", "perola"], "chestReward": false, "page": "safira", "freeLife": true, "royal": false},
  {"realm": 3, "sector": 3, "goal": {"type": "blocks", "target": 11, "chest": false}, "moves": 21, "obstacle": "Gelo", "drops": ["cristal", "po_estelar", "perola"], "chestReward": false, "page": "esmeralda", "freeLife": true, "royal": false},
  {"realm": 3, "sector": 4, "goal": {"type": "collect", "target": 16, "chest": false}, "moves": 22, "obstacle": "Rocha de cristal", "drops": ["cristal", "po_estelar", "perola"], "chestReward": true, "page": "cristal_gelo", "freeLife": false, "royal": false},
  {"realm": 3, "sector": 5, "goal": {"type": "blocks", "target": 17, "chest": true}, "moves": 23, "obstacle": "Gelo", "drops": ["cristal", "po_estelar", "perola"], "chestReward": true, "page": "lente", "freeLife": false, "royal": true},
  {"realm": 3, "sector": 6, "goal": {"type": "blocks", "target": 14, "chest": false}, "moves": 24, "obstacle": "Rocha de cristal", "drops": ["cristal", "po_estelar", "perola"], "chestReward": false, "page": "ampulheta", "freeLife": false, "royal": false},
  {"realm": 3, "sector": 7, "goal": {"type": "collect", "target": 19, "chest": false}, "moves": 24, "obstacle": "Gelo", "drops": ["cristal", "po_estelar", "perola"], "chestReward": false, "page": "espelho", "freeLife": false, "royal": false},
  {"realm": 3, "sector": 8, "goal": {"type": "blocks", "target": 16, "chest": false}, "moves": 25, "obstacle": "Rocha de cristal", "drops": ["cristal", "po_estelar", "perola", "gelo", "frasco"], "chestReward": true, "page": "luz", "freeLife": false, "royal": false},
  {"realm": 3, "sector": 9, "goal": {"type": "blocks", "target": 17, "chest": false}, "moves": 26, "obstacle": "Gelo", "drops": ["cristal", "po_estelar", "perola", "gelo", "frasco"], "chestReward": false, "page": "nevoa", "freeLife": false, "royal": false},
  {"realm": 3, "sector": 10, "goal": {"type": "blocks", "target": 22, "chest": true}, "moves": 26, "obstacle": "Rocha de cristal", "drops": ["cristal", "po_estelar", "perola", "gelo", "frasco"], "chestReward": true, "page": "ess_estelar", "freeLife": false, "royal": true},
  {"realm": 3, "sector": 11, "goal": {"type": "blocks", "target": 19, "chest": false}, "moves": 27, "obstacle": "Gelo", "drops": ["cristal", "po_estelar", "perola", "gelo", "frasco"], "chestReward": false, "page": "po_magico", "freeLife": false, "royal": false},
  {"realm": 3, "sector": 12, "goal": {"type": "blocks", "target": 20, "chest": false}, "moves": 28, "obstacle": "Rocha de cristal", "drops": ["cristal", "po_estelar", "perola", "gelo", "frasco"], "chestReward": true, "page": "agua_cristal", "freeLife": false, "royal": false},
  {"realm": 3, "sector": 13, "goal": {"type": "collect", "target": 25, "chest": false}, "moves": 29, "obstacle": "Gelo", "drops": ["cristal", "po_estelar", "perola", "gelo", "frasco"], "chestReward": false, "page": "pocao_brilho", "freeLife": false, "royal": false},
  {"realm": 3, "sector": 14, "goal": {"type": "blocks", "target": 22, "chest": false}, "moves": 29, "obstacle": "Rocha de cristal", "drops": ["cristal", "po_estelar", "perola", "gelo", "frasco"], "chestReward": false, "page": "pocao_sono", "freeLife": false, "royal": false},
  {"realm": 3, "sector": 15, "goal": {"type": "blocks", "target": 27, "chest": true}, "moves": 30, "obstacle": "Gelo", "drops": ["cristal", "po_estelar", "perola", "gelo", "frasco"], "chestReward": true, "page": "pocao_invis", "freeLife": false, "royal": true}
];

// Dificuldade por reino (planilha, aba Reinos): a meta sobe e as jogadas descem a cada setor.
// Setores 5, 10 e 15 têm 1 jogada a menos. Metas de "coletar" usam 70% (é uma cor só).
export const DIFFICULTY = {
  1: { goal: [15, 40], moves: [22, 18], colors: 5, layers: [1, 2] },
  2: { goal: [25, 55], moves: [20, 16], colors: 6, layers: [2, 3] },
  3: { goal: [35, 65], moves: [18, 15], colors: 6, layers: [3, 3] },
};
const COLLECT_FACTOR = 0.7;
const lerp = ([a, b], sector) => a + ((sector - 1) * (b - a)) / 14;

// Silvestres espalhados: o 1º cai desde o setor 1, o 2º a partir do 4 e o 3º a partir do 7
const WILD = { 1: ['semente', 'orvalho', 'penugem'], 2: ['cogumelo', 'flor_lunar', 'raiz'], 3: ['cristal', 'po_estelar', 'perola'] };
const wildFrom = (id, realm) => [1, 4, 7][WILD[realm].indexOf(id)] || 1;

export const SECTORS = BASE_SECTORS.map((s) => {
  const d = DIFFICULTY[s.realm];
  const target = Math.round(lerp(d.goal, s.sector) * (s.goal.type === 'collect' ? COLLECT_FACTOR : 1));
  return {
    ...s,
    goal: { ...s.goal, target },
    moves: Math.round(lerp(d.moves, s.sector)) - (s.sector % 5 === 0 ? 1 : 0),
    drops: s.drops.filter((id) => !WILD[s.realm].includes(id) || s.sector >= wildFrom(id, s.realm)),
    freeLife: false, // toda partida custa 1 vida
    colors: d.colors,
    layers: d.layers,
  };
});

export const sectorsOf = (realm) => SECTORS.filter((s) => s.realm === realm);
