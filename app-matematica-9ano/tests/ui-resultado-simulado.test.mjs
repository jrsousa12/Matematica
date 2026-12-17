// Revisão das erradas no resultado do simulado: cada tipo de questão mostra a resposta do aluno do jeito certo.
// Fixo aqui porque o simulado sorteia as questões e o de ponta a ponta nem sempre erra uma numérica.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';

instalarBancoFalso();
const { db } = await import('../js/db/schema.js');
const { blocoSimulado } = await import('../js/ui/resultado-simulado.js');

const questoes = [
  { id: 'n1', habilidade: '9N1.5', tipo: 'numerica', enunciado: 'Quanto é 3 + 4?', resposta: '7', explicacao_erro: 'Some as unidades.' },
  { id: 'm1', habilidade: '9N1.5', tipo: 'multipla_escolha', enunciado: 'Quanto é 2 + 2?', alternativas: ['3', '4', '5', '6'], correta: 'B' },
  { id: 'v1', habilidade: '9N1.5', tipo: 'verdadeiro_falso', enunciado: '1 é primo.', correta: false }
];
await db.questoes_hab.bulkPut(questoes);

test('revisão das erradas: numérica mostra o que foi digitado, protegido', async () => {
  const html = await blocoSimulado({ simulado: { porHabilidade: [{ habilidade: '9N1.5', acertos: 1, total: 4 }],
    erradas: [{ questao_id: 'n1', resposta: '<b>9' }, { questao_id: 'm1', resposta: 'C' }, { questao_id: 'v1', resposta: 'V' },
      { questao_id: 'n1', resposta: '' }, { questao_id: 'sumiu', resposta: 'A' }] } }, new Map([['9N1.5', 'Operações']]));
  assert.match(html, /Sua resposta:<\/strong> &lt;b&gt;9/, 'numérica: texto digitado, sem virar HTML');
  assert.match(html, /Resposta certa:<\/strong> 7/, 'numérica: a resposta certa');
  assert.match(html, /Sua resposta:<\/strong> C\) 5/, 'múltipla escolha: letra e alternativa');
  assert.match(html, /Sua resposta:<\/strong> Verdadeiro/, 'V ou F: a palavra');
  assert.match(html, /Sua resposta:<\/strong> sem resposta/, 'em branco: "sem resposta"');
  assert.match(html, /Questão 1 de 5/);
  assert.equal((html.match(/revisao-errada/g) || []).length, 4, 'questão que não existe mais é pulada');
  assert.match(html, /Operações/);
});
