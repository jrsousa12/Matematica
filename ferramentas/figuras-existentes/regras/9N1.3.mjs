// Regra da 9N1.3 (racionais e irracionais): 1 questão ganha figura, para a habilidade voltar à meta de metade com apoio visual.
// A figura mostra a área do terreno; o lado, que é o que se pergunta, fica com "?".
import { candidatas } from './util.mjs';

const MANUAIS = {
  '9N1.3_q005': {
    enunciado: 'A figura mostra um terreno quadrado, com a sua área. A medida do lado desse terreno, em metros, é representada por um número:',
    figura: { molde: 'raizes', dados: { itens: [{ tipo: 'quadrado', medida: 20, unidade: 'm', lado: '?' }] } },
  },
};

export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of candidatas(questoes, '9N1.3')) {
    const r = MANUAIS[q.id];
    if (r) ajustes.push({ id: q.id, ...r }); else sem.push(q.id);
  }
  return { ajustes, sem };
}
