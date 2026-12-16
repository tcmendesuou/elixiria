// Etapa 5 — Retenção: daily de 7 dias, missões diárias, coleções e Febre da Loja.
// Valores iniciais, para afinar em teste (depois entram na Tabela Mestre, aba Economia).

// Dia do calendário no horário do celular (ex.: "2026-12-11")
export function dayKey(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------- Daily de 7 dias ----------
// Pausa em vez de zerar: se o jogador faltar um dia, continua de onde parou.
// Depois do dia 7, recomeça no dia 1.
export const DAILY_REWARDS = [
  { gold: 50 },
  { hints: 1 },
  { gold: 100 },
  { crystals: 5 },
  { gold: 150, hints: 1 },
  { crystals: 10 },
  { gold: 200, crystals: 20 },
];

// ---------- Missões diárias ----------
// 3 por dia, sorteadas no começo do dia. Liberam no nível 6 do mago.
export const MISSIONS_FROM_LEVEL = 6;
export const MISSIONS_PER_DAY = 3;
export const MISSIONS_BONUS = { crystals: 10 }; // completar as 3

// type = o que conta progresso; target(level) = quanto precisa; reward = prêmio
export const MISSION_POOL = [
  { id: 'deliver', type: 'deliver', target: (lv) => (lv < 10 ? 5 : 8), reward: { gold: 400 } },
  { id: 'produce', type: 'produce', target: (lv) => (lv < 10 ? 15 : 30), reward: { gold: 300 } },
  { id: 'gold', type: 'gold', target: (lv) => (lv < 10 ? 400 : 1200), reward: { gold: 300, hints: 1 } },
  { id: 'sector', type: 'sector', target: () => 2, reward: { gold: 350 } },
  { id: 'play', type: 'play', target: () => 3, reward: { crystals: 6 } },
  { id: 'discover', type: 'discover', target: () => 1, reward: { gold: 300 } },
];

// ---------- Coleções ----------
// Cada coleção completa (todos os itens descobertos) dá cristais uma vez.
export const COLLECTIONS = [
  { id: 'terra_fogo', realm: 1, pt: 'Terra e Fogo', reward: 10, items: ['lama', 'lava', 'poeira', 'pedra', 'areia', 'pantano', 'centelha', 'planta', 'broto'] },
  { id: 'ar_agua', realm: 1, pt: 'Ar e Água', reward: 10, items: ['vapor', 'brisa', 'energia', 'nuvem', 'chuva', 'tempestade', 'gelo', 'travesseiro'] },
  { id: 'jardim', realm: 2, pt: 'Jardim Encantado', reward: 15, items: ['arvore', 'erva', 'mel', 'abobora', 'cinzas', 'adubo', 'cogu_brilho', 'ess_floral', 'oleo_raiz', 'xarope'] },
  { id: 'pocoes', realm: 2, pt: 'Poções Clássicas', reward: 15, items: ['frasco', 'agua_pura', 'tonico', 'pocao_basica', 'pocao_cura', 'veneno', 'pocao_mana', 'elixir_vital'] },
  { id: 'gemas', realm: 3, pt: 'Gemas e Vidros', reward: 20, items: ['rubi', 'safira', 'esmeralda', 'cristal_gelo', 'lente', 'espelho', 'ampulheta', 'bola_cristal'] },
  { id: 'encantos', realm: 3, pt: 'Encantos da Noite', reward: 20, items: ['luz', 'po_magico', 'agua_cristal', 'pocao_brilho', 'pocao_sono', 'pocao_invis', 'elixir_lunar', 'nevoa', 'ess_estelar'] },
];

// ---------- Febre da Loja ----------
// Aparece sozinha de vez em quando como oferta (vídeo). Libera no nível 4 do mago.
export const FEVER = {
  fromLevel: 4,
  durationMs: 10 * 60 * 1000, // 10 min de febre
  offerMs: 30 * 1000, // a oferta fica 30 s na tela
  intervalMs: 45 * 60 * 1000, // no máximo 1 oferta a cada 45 min
  firstDelayMs: 2 * 60 * 1000, // primeira oferta: 2 min depois de abrir o jogo
  speed: 2, // produção 2x
  goldBonus: 1, // +100% de ouro nos pedidos
  maxGoldMult: 3, // teto: ouro até 3x o valor do pedido (Febre + Coletar 2x)
};
