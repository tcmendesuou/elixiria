// Clientes que fazem pedidos na bancada.
// Cada cliente pertence a UM reino (volta várias vezes no mesmo reino, nunca em outro).
// tier = quão "chique" é: 1 simples, 2 intermediário, 3 nobre/realeza.
// O tier liberado acompanha a prosperidade do reino (vila nível 1, 2 e 3).
// royal = cliente da Encomenda Real daquele reino (não aparece na bancada).
// Arte: public/assets/clients/{id}.webp

const C = (id, pt, realm, tier, line, extra = {}) => ({ id, pt, realm, tier, line, ...extra });

export const CLIENT_LIST = [
  // ---------- Reino 1 · Vila do Riacho ----------
  C('aldeao-pobre', 'Aldeão Pobre', 1, 1, 'Não tenho muito, mas pago o que posso!'),
  C('camponesa', 'Camponesa', 1, 1, 'A colheita precisa de uma ajudinha mágica.'),
  C('pescador', 'Pescador', 1, 1, 'Os peixes andam fugindo do meu anzol...'),
  C('lenhador', 'Lenhador', 1, 1, 'Meu machado precisa de força extra!'),
  C('pescadora', 'Pescadora', 1, 1, 'O riacho anda agitado hoje.'),
  C('padeiro', 'Padeiro', 1, 1, 'Meu forno não esquenta direito!'),
  C('apicultor', 'Apicultor', 1, 1, 'As abelhas estão preguiçosas esta semana.'),
  C('ferreira', 'Ferreira', 1, 2, 'Preciso disso para temperar o aço.'),
  C('taberneiro', 'Taberneiro', 1, 2, 'A taverna lota hoje à noite!'),
  C('estalajadeira', 'Estalajadeira', 1, 2, 'Tenho hóspedes muito exigentes.'),
  C('confeiteira', 'Confeiteira', 1, 2, 'Um toque mágico no bolo, por favor!'),
  C('tecela', 'Tecelã', 1, 2, 'Fios encantados não se fazem sozinhos.'),
  C('florista', 'Florista', 1, 2, 'Minhas flores murcharam de saudade.'),
  C('jardineiro', 'Jardineiro', 1, 2, 'Esse canteiro precisa de vida nova.'),
  C('viajante', 'Viajante', 1, 2, 'Vou longe, preciso levar provisões.'),
  C('mensageira', 'Mensageira', 1, 2, 'Rápido, tenho entregas o dia todo!'),
  C('guarda', 'Guarda', 1, 3, 'Ordens do capitão: urgente!'),
  C('capita-da-guarda', 'Capitã da Guarda', 1, 3, 'A vila conta com a sua oficina.'),
  C('mercadora', 'Mercadora', 1, 3, 'Revendo tudo na feira da cidade!'),
  C('alfaiate', 'Alfaiate', 1, 3, 'Para um tecido digno de nobres.'),
  C('nobre', 'Nobre', 1, 3, 'Espero qualidade à altura do meu título.'),
  C('dama-da-corte', 'Dama da Corte', 1, 3, 'É para o baile da semana que vem!'),
  C('herborista', 'Herborista', 1, 3, 'A colheita da vila depende disso.', { royal: true }),

  // ---------- Reino 2 · Bosque das Ervas ----------
  C('cacadora', 'Caçadora', 2, 1, 'Silêncio... a presa está perto.'),
  C('elfo-cacador', 'Elfo Caçador', 2, 1, 'Minhas flechas precisam de encanto.'),
  C('gnoma-cozinheira', 'Gnoma Cozinheira', 2, 1, 'Falta um tempero mágico na sopa!'),
  C('gnoma-tecela', 'Gnoma Tecelã', 2, 1, 'Fio de teia de fada, você tem?'),
  C('veterinaria', 'Veterinária', 2, 1, 'Meus bichinhos estão adoentados.'),
  C('domador', 'Domador', 2, 1, 'O lobo só obedece depois do tônico.'),
  C('curandeira', 'Curandeira', 2, 1, 'Tenho muitos doentes para cuidar.'),
  C('elfa-curandeira', 'Elfa Curandeira', 2, 2, 'A floresta sente dor, sabia?'),
  C('elfa-artesa', 'Elfa Artesã', 2, 2, 'Para uma peça que vai durar séculos.'),
  C('gnomo-inventor', 'Gnomo Inventor', 2, 2, 'Minha máquina vai funcionar desta vez!'),
  C('druida', 'Druida', 2, 2, 'As árvores me pediram isso.'),
  C('bruxa-da-floresta', 'Bruxa da Floresta', 2, 2, 'Hehe... para uma receitinha minha.'),
  C('bruxa-errante', 'Bruxa Errante', 2, 2, 'Estou só de passagem, seja rápido!'),
  C('fada-mensageira', 'Fada Mensageira', 2, 2, 'A rainha das fadas mandou buscar!'),
  C('bardo', 'Bardo', 2, 2, 'Vou compor uma canção sobre você!'),
  C('barda', 'Barda', 2, 2, 'Minha voz precisa brilhar hoje à noite.'),
  C('sabio-elfico', 'Sábio Élfico', 2, 3, 'Já vi mil anos, mas nunca isso.'),
  C('bruxa-ancia', 'Bruxa Anciã', 2, 3, 'Na minha época, faziam melhor...'),
  C('ninfa-do-lago', 'Ninfa do Lago', 2, 3, 'As águas do lago precisam de você.'),
  C('silfide-do-vento', 'Sílfide do Vento', 2, 3, 'O vento me trouxe até sua oficina.'),
  C('bruxa-do-pantano', 'Bruxa do Pântano', 2, 3, 'Meu sapo também agradece.'),
  C('conde', 'Conde', 2, 3, 'Meu castelo no bosque merece o melhor.'),
  C('condessa', 'Condessa', 2, 3, 'Discrição, por favor. É um presente.'),
  C('guardiao-da-floresta', 'Guardião da Floresta', 2, 3, 'A floresta está adoecendo.', { royal: true }),

  // ---------- Reino 3 · Grutas de Cristal ----------
  C('gnomo-minerador', 'Gnomo Minerador', 3, 1, 'Achei um veio novo nas grutas!'),
  C('artesao', 'Artesão', 3, 1, 'Minhas ferramentas precisam de brilho.'),
  C('estudante', 'Estudante', 3, 1, 'É para a prova de amanhã!'),
  C('explorador', 'Explorador', 3, 1, 'As grutas mais fundas me esperam.'),
  C('cartografa', 'Cartógrafa', 3, 1, 'Preciso de luz para mapear as grutas.'),
  C('curiosa-viajante', 'Curiosa Viajante', 3, 1, 'Ouvi falar da sua oficina lá longe!'),
  C('monge', 'Monge', 3, 1, 'Paciência... mas não demore muito.'),
  C('bibliotecaria', 'Bibliotecária', 3, 2, 'Um livro antigo pediu isso.'),
  C('astronomo', 'Astrônomo', 3, 2, 'As estrelas estão alinhadas hoje!'),
  C('joalheiro', 'Joalheiro', 3, 2, 'Para uma joia sem igual.'),
  C('ferreiro-elfico', 'Ferreiro Élfico', 3, 2, 'Aço élfico exige ingredientes raros.'),
  C('colecionador', 'Colecionador', 3, 2, 'Vai direto para a minha coleção!'),
  C('acolita', 'Acólita', 3, 2, 'É para a cerimônia do templo.'),
  C('vidente', 'Vidente', 3, 2, 'Eu já sabia que você aceitaria.'),
  C('oraculo', 'Oráculo', 3, 2, 'O futuro pede este item.'),
  C('elementalista', 'Elementalista', 3, 2, 'Fogo e gelo precisam de equilíbrio.'),
  C('feiticeiro', 'Feiticeiro', 3, 2, 'Um feitiço poderoso, nada perigoso... acho.'),
  C('alquimista', 'Alquimista', 3, 3, 'Quero ver se você é melhor que eu.'),
  C('mestre-de-pocoes', 'Mestre de Poções', 3, 3, 'Mostre-me do que é capaz, aprendiz.'),
  C('inquisidor', 'Inquisidor', 3, 3, 'Tudo dentro das regras, espero.'),
  C('cacador-de-reliquias', 'Caçador de Relíquias', 3, 3, 'Para abrir uma porta muito antiga.'),
  C('aprendiz-rival', 'Aprendiz Rival', 3, 3, 'Duvido que você consiga fazer isso!'),
  C('principe', 'Príncipe', 3, 3, 'Para impressionar alguém especial.'),
  C('princesa', 'Princesa', 3, 3, 'Papai não pode saber disso!'),
  C('rainha', 'Rainha', 3, 3, 'O reino inteiro vai ver este presente.'),
  C('rei', 'Rei', 3, 3, 'Que seja digno da coroa!'),
  C('mago-da-torre', 'Arquimago Real', 3, 3, 'O Rei visitará as grutas em breve.', { royal: true }),

  // ---------- Reservados para os próximos reinos (v1.1) ----------
  C('mercador-exotico', 'Mercador Exótico', 4, 2, 'Trago especiarias de terras distantes.'),
  C('contrabandista', 'Contrabandista', 4, 1, 'Ninguém precisa saber, certo?'),
  C('pirata', 'Pirata', 4, 2, 'Arr! Pago em moedas de ouro!'),
  C('capita-de-navio', 'Capitã de Navio', 4, 3, 'Meu navio zarpa ao amanhecer.'),
  C('naufrago', 'Náufrago', 4, 1, 'Faz anos que não vejo uma loja!'),
  C('marinheiro', 'Marinheiro', 4, 1, 'O mar anda bravo, preciso de proteção.'),
];

export const CLIENT = Object.fromEntries(CLIENT_LIST.map((c) => [c.id, c]));

// Nomes dos clientes antigos (saves de antes desta versão)
const LEGACY = { merlin: 'Merlin', luna: 'Luna', arthur: 'Sir Arthur', morgana: 'Morgana' };

export const clientName = (id) => CLIENT[id]?.pt || LEGACY[id] || id;
export const clientLine = (id) => CLIENT[id]?.line || 'Preciso disso com urgência!';

// Clientes da bancada de um reino até um tier (sem os da Encomenda Real)
export function clientsFor(realm, maxTier) {
  // Depois do último reino da v1 (Modo Infinito), usa os clientes do reino 3
  const r = CLIENT_LIST.some((c) => c.realm === realm && !c.royal) ? realm : 3;
  return CLIENT_LIST.filter((c) => c.realm === r && !c.royal && c.tier <= maxTier);
}
