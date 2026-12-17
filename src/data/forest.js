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

// Floresta longa: 50 setores por reino. Os 15 setores da tabela servem de molde (tipo de meta,
// baús, páginas na ordem); o resto é gerado aqui.
export const SECTORS_PER_REALM = 50;

// Dificuldade por reino (planilha, aba Reinos): a meta sobe e as jogadas descem ao longo dos 50 setores.
// Setores múltiplos de 5 têm 1 jogada a menos. Metas de "coletar" usam 70% (é uma cor só).
export const DIFFICULTY = {
  1: { goal: [15, 45], moves: [28, 24], colors: 5, layers: [1, 2] },
  2: { goal: [25, 60], moves: [26, 22], colors: 6, layers: [2, 3] },
  3: { goal: [35, 70], moves: [24, 20], colors: 6, layers: [3, 3] },
};
const COLLECT_FACTOR = 0.7;
const N = SECTORS_PER_REALM;
const lerp = ([a, b], sector) => a + ((sector - 1) * (b - a)) / (N - 1);

// Silvestres espalhados: o 1º cai desde o setor 1, o 2º a partir do 8 e o 3º a partir do 16
const WILD = { 1: ['semente', 'orvalho', 'penugem'], 2: ['cogumelo', 'flor_lunar', 'raiz'], 3: ['cristal', 'po_estelar', 'perola'] };
const WILD_FROM = [1, 8, 16];

// Receitas que dá para descobrir no Lab sem página (as outras vêm das páginas da floresta)
export const FREE_RECIPES = new Set(['lama', 'vapor', 'lava', 'poeira', 'brisa', 'energia', 'broto', 'planta', 'veneno', 'pocao_mana', 'elixir_vital', 'bola_cristal', 'elixir_lunar']);

function buildRealm(realm) {
  const base = BASE_SECTORS.filter((s) => s.realm === realm);
  const pages = base.map((s) => s.page).filter((id) => id && !FREE_RECIPES.has(id)); // só receitas que precisam de página
  const obstacles = [...new Set(base.map((s) => s.obstacle))];
  const d = DIFFICULTY[realm];
  // Páginas do Grimório espalhadas pelos 50 setores (a 1ª no setor 1, a última perto do fim)
  const pageAt = {};
  pages.forEach((id, k) => { pageAt[Math.round(1 + (k * (N - 4)) / Math.max(1, pages.length - 1))] = id; });
  const learnedBy = (sector) => Object.entries(pageAt).filter(([sec]) => Number(sec) <= sector - 3).map(([, id]) => id);
  const out = [];
  for (let sector = 1; sector <= N; sector++) {
    const mold = base[(sector - 1) % base.length];
    const type = mold.goal.type;
    const target = Math.round(lerp(d.goal, sector) * (type === 'collect' ? COLLECT_FACTOR : 1));
    // O que cai nos blocos: silvestres liberados + 2 itens de receitas já aprendidas (a floresta ajuda a produção)
    const wild = WILD[realm].filter((_, i) => sector >= WILD_FROM[i]);
    const learned = learnedBy(sector);
    const extras = learned.length ? [...new Set([learned[sector % learned.length], learned[(sector * 7 + 3) % learned.length]])] : [];
    out.push({
      realm,
      sector,
      goal: { type, target, chest: sector % 5 === 0 },
      moves: Math.round(lerp(d.moves, sector)) - (sector % 5 === 0 ? 1 : 0),
      obstacle: obstacles[(sector - 1) % obstacles.length],
      drops: [...wild, ...extras],
      chestReward: mold.chestReward || sector % 5 === 0,
      page: pageAt[sector] || null,
      freeLife: false, // toda partida custa 1 vida
      royal: sector % 10 === 0,
      colors: d.colors,
      layers: d.layers,
    });
  }
  return out;
}

export const SECTORS = [1, 2, 3].flatMap(buildRealm);

export const sectorsOf = (realm) => SECTORS.filter((s) => s.realm === realm);
