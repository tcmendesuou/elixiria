// Aprendizes que o jogador pode escolher. gender: 'f' (aprendiz mulher) ou 'm' (aprendiz homem).
// Para liberar um novo aprendiz: coloque as artes em public/assets/characters/aprendiz-N/ e mude available para true.
export const CHARACTERS = {
  1: { gender: 'f', available: true },
  2: { gender: 'm', available: true }, // Gnomo
  3: { gender: 'f', available: true }, // Elfa
  4: { gender: 'm', available: true }, // Humano
};

export const genderOf = (n) => CHARACTERS[n]?.gender || 'f';
