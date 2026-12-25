// Brasão do nível (prévia aprovada em 25/12/2026): 15 níveis, cada um com um desenho mais completo,
// e peças que o aluno escolhe (formato, cor e símbolo), abertas por nível. Funções puras.

export const GANHOS = ['o escudo e o seu símbolo', 'borda interna', 'cravos de metal', 'faixa com o nome', 'ramos de louro',
  'estrela no topo', 'moldura de prata', 'asas', 'três estrelas', 'asas grandes', 'moldura de ouro', 'coroa', 'raios de luz',
  'anel orbital com planeta', 'pedras preciosas e brilho final'];

const peca = (id, nome, de = 1) => ({ id, nome, de }); // de = nível em que abre

export const PECAS = {
  forma: { titulo: 'Formato', itens: [peca('escudo', 'Escudo'), peca('hexagono', 'Hexágono'), peca('redondo', 'Medalhão', 3),
    peca('cristal', 'Cristal', 6), peca('ogiva', 'Foguete', 9)] },
  cor: { titulo: 'Cor', itens: [peca('anil', 'Anil'), peca('mar', 'Mar'), peca('mata', 'Mata'), peca('rubi', 'Rubi', 4),
    peca('sol', 'Pôr do sol', 7), peca('noite', 'Noite', 12)] },
  simbolo: { titulo: 'Símbolo', itens: [peca('pi', 'Pi'), peca('raiz', 'Raiz'), peca('triangulo', 'Triângulo'),
    peca('infinito', 'Infinito', 2), peca('xis', 'Incógnita', 5), peca('foguete', 'Foguete', 8), peca('planeta', 'Planeta', 11)] }
};

// Escolha guardada -> escolha válida para o nível: peça desconhecida ou ainda fechada volta à primeira.
export function normalizarBrasao(escolha, nivel = PECAS.forma.itens.length * 3) {
  return Object.fromEntries(Object.entries(PECAS).map(([tipo, { itens }]) => {
    const item = itens.find((i) => i.id === escolha?.[tipo] && i.de <= nivel);
    return [tipo, (item || itens[0]).id];
  }));
}
