import test from 'node:test';
import assert from 'node:assert/strict';
import { criarCodigoTrilha, lerCodigoTrilha, MAX_SORTEIO } from '../js/motor/trilha-adaptada.js';
import { montarMissao } from '../js/motor/missao.js';
import { montarFerias } from '../js/motor/ferias.js';
import { planoContinuar } from '../js/motor/continuar.js';
import { novoErro } from '../js/motor/revisao.js';
import { lerCodigo } from '../js/motor/liberacao.js';

const DIFS = ['facil', 'media', 'dificil'];
const questoes = (hab, n, difs = DIFS) => Array.from({ length: n }, (_, i) => ({
  id: `${hab}_q${i + 1}`, habilidade: hab, tipo: 'multipla_escolha', dificuldade: difs[i % difs.length], uso: 'pratica', ativa: true }));
const semente = () => { let s = 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const base = (extra = {}) => ({ adaptada: true, questoes: questoes('A', 30), habilidades: [{ codigo: 'A', bimestre: 1, ordem: 1 }],
  liberadas: [{ codigo: 'A' }], dominio: [], fila: [], respostas: [], dia: '2027-02-10', ...extra });
const niveis = (m) => m.itens.map((i) => i.nivel);

test('código T-: todos vão e voltam, ligar e desligar, e o engano de digitação é recusado', () => {
  for (let s = 0; s <= MAX_SORTEIO; s++) for (const ligar of [true, false]) {
    const codigo = criarCodigoTrilha(ligar, s);
    assert.match(codigo, /^T-[2-9A-HJ-NP-Z]{4}$/);
    assert.deepEqual(lerCodigoTrilha(codigo), { valido: true, ligar, codigo });
  }
  const c = criarCodigoTrilha(true, 40);
  assert.equal(lerCodigoTrilha(` ${c.toLowerCase().replace('-', ' ')} `).codigo, c);
  const trocada = c.slice(0, -1) + (c.at(-1) === '2' ? '3' : '2');
  for (const ruim of [trocada, c.slice(2), 'L-2222', 'T-22', 'T-0000', '', null]) assert.equal(lerCodigoTrilha(ruim).valido, false);
  assert.equal(lerCodigo(c).valido, false, 'não serve como código de liberação');
  assert.throws(() => criarCodigoTrilha(true, 512), RangeError);
  assert.throws(() => criarCodigoTrilha(true, 1.5), RangeError);
});

test('missão adaptada: 5 questões, 4 fáceis e 1 média, nenhuma difícil', () => {
  assert.deepEqual(niveis(montarMissao(base(), semente())), [1, 1, 2, 1, 1]);
  assert.equal(montarMissao(base({ adaptada: false }), semente()).itens.length, 8);
});

test('missão adaptada: prefere repetir uma fácil a subir a dificuldade; sem fáceis, usa as médias', () => {
  const faceis = base().questoes.filter((q) => q.dificuldade === 'facil');
  const respostas = faceis.map((q) => ({ questao_id: q.id, correta: true, origem: 'missao', respondida_em: '2027-02-01' }));
  assert.deepEqual(niveis(montarMissao(base({ respostas }), semente())), [1, 1, 2, 1, 1]);
  assert.deepEqual(niveis(montarMissao(base({ questoes: questoes('A', 9, ['media', 'dificil']) }), semente())), [2, 2, 2, 2, 2]);
});

test('missão adaptada: no máximo 1 revisão, no lugar da média, e revisão difícil não entra', () => {
  const fila = ['A_q2', 'A_q5', 'A_q3'].map((id) => novoErro(id, 'A', '2027-02-01'));
  const m = montarMissao(base({ fila }), semente());
  assert.deepEqual(m.itens.map((i) => i.origem === 'revisao'), [false, false, true, false, false]);
  const soDificil = montarMissao(base({ fila: [novoErro('A_q3', 'A', '2027-02-01')] }), semente());
  assert.ok(soDificil.itens.every((i) => i.questao_id !== 'A_q3'));
  assert.equal(soDificil.itens.length, 5);
});

test('missão de férias adaptada: 5 questões, nenhuma difícil', () => {
  const m = montarFerias(base(), semente());
  assert.equal(m.itens.length, 5);
  assert.ok(m.itens.every((i) => i.nivel < 3));
});

test('Início: o texto diz 5 questões e no máximo uma revisão', () => {
  const r = { podeMissao: true, sessoesHoje: 0, revisaoPendente: 4, tamanhoMissao: 5, habilidade: null };
  assert.equal(planoContinuar(r).texto, '5 questões, cerca de 6 minutos. Uma delas é revisão.');
});
