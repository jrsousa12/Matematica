// "Minha coleção": quanto o aluno tem de cada coleção e no total. Função pura.
// Cada coleção chega como [tem, total]; a ordem aqui é a da tela.

export const COLECOES = [
  { id: 'figurinhas', nome: 'Figurinhas', rota: 'album' },
  { id: 'cartas', nome: 'Cartas', rota: 'cartas' },
  { id: 'trofeus', nome: 'Troféus', rota: 'colecao/trofeus' },
  { id: 'selos', nome: 'Selos', rota: 'colecao/selos' },
  { id: 'conquistas', nome: 'Conquistas', rota: 'colecao/conquistas' },
  { id: 'acessorios', nome: 'Acessórios', rota: 'colecao/acessorios' }
];

const porcento = (tem, total) => (total ? Math.round((tem / total) * 100) : 0);

export function resumoColecao(numeros) {
  const pecas = COLECOES.map((c) => {
    const [tem, total] = numeros[c.id];
    return { ...c, tem, total, percentual: porcento(tem, total) };
  });
  const tem = pecas.reduce((s, p) => s + p.tem, 0);
  const total = pecas.reduce((s, p) => s + p.total, 0);
  return { pecas, tem, total, percentual: porcento(tem, total) };
}
