// Guarda-roupa do mago: abre ao chegar no reino 2.
// Cada peça ocupa uma parte (slot); o mago veste 1 peça por parte e pode misturar à vontade.
// As peças ainda vão ser criadas: é só adicionar em OUTFITS seguindo o exemplo comentado.
export const WARDROBE_FROM_REALM = 2;

export const SLOTS = [
  { id: 'chapeu', pt: 'Chapéu' },
  { id: 'camiseta', pt: 'Camiseta' },
  { id: 'calca', pt: 'Calça' },
  { id: 'cajado', pt: 'Cajado' },
  { id: 'esfera', pt: 'Esfera de elixir' },
  { id: 'bola', pt: 'Bola de elementos' },
];

// Exemplo de peça (descomente e ajuste quando as artes estiverem prontas):
// {
//   id: 'chapeu_viajante',          // nome único, sem espaço
//   slot: 'chapeu',                 // chapeu | camiseta | calca | cajado | esfera | bola
//   pt: 'Chapéu do Viajante',
//   mageLevel: 7,                   // nível do mago para liberar
//   price: { gold: 5000 },          // especiais usam { crystals: 80 }
//   special: false,                 // true = aba Especiais
//   bonus: { gold: 0.05 },          // gold (ouro nos pedidos), speed (produção), moves (jogadas), drop (achados)
// },
export const OUTFITS = [];

export const OUTFIT = Object.fromEntries(OUTFITS.map((o) => [o.id, o]));

// Texto do bônus de uma peça
export function bonusText(b = {}) {
  const parts = [];
  if (b.gold) parts.push(`+${Math.round(b.gold * 100)}% de ouro`);
  if (b.speed) parts.push(`+${Math.round(b.speed * 100)}% de velocidade`);
  if (b.moves) parts.push(`+${b.moves} jogada${b.moves > 1 ? 's' : ''}`);
  if (b.drop) parts.push(`+${Math.round(b.drop * 100)}% de achados`);
  return parts.join(' · ');
}

// Soma dos bônus das peças vestidas
export function wardrobeBonus(state) {
  const total = { gold: 0, speed: 0, moves: 0, drop: 0 };
  for (const id of Object.values(state.wardrobe?.equipped || {})) {
    const b = OUTFIT[id]?.bonus || {};
    for (const k of Object.keys(total)) total[k] += b[k] || 0;
  }
  return total;
}
