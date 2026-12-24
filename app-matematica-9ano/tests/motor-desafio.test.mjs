import test from 'node:test';
import assert from 'node:assert/strict';
import {
  criarCodigoDesafio, lerCodigoDesafio, montarDesafio, validoAte, dentroDoPrazo, bateu, novoDesafio, registrarTentativa,
  tentativasRestantes, liberou, melhorNota, podeTentar, parAtivo, TENTATIVAS
} from '../js/motor/desafio.js';
import { criarCodigoSimulado, lerCodigoSimulado } from '../js/motor/codigo-simulado.js';

const HABS = [{ codigo: 'A', bimestre: 1, ordem: 1 }, { codigo: 'B', bimestre: 1, ordem: 2 }];
const DIFS = ['facil', 'media', 'dificil'];
const qs = (hab, n) => Array.from({ length: n }, (_, i) => ({
  id: `${hab}_q${String(i + 1).padStart(2, '0')}`, habilidade: hab, dificuldade: DIFS[i % 3], uso: 'pratica', ativa: true
}));
const DADOS = { bimestre: 1, mascara: 0b11, quantidade: 10, semente: 77 };
const CAL = { provas: [{ id: 'b1', bimestre: 1, data: '2027-04-10' }, { id: 'b2', bimestre: 2, data: 'quebrado' }] };

test('código do desafio: ida e volta, exige o D e não se confunde com o do simulado', () => {
  const codigo = criarCodigoDesafio(DADOS);
  assert.match(codigo, /^D-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
  const lido = lerCodigoDesafio(` ${codigo.toLowerCase().replace(/-/g, ' ')} `);
  assert.equal(lido.valido, true);
  assert.deepEqual([lido.codigo, lido.bimestre, lido.mascara, lido.quantidade, lido.semente], [codigo, 1, 3, 10, 77]);
  const simulado = criarCodigoSimulado(DADOS);
  assert.equal(lerCodigoDesafio(simulado).valido, false);
  assert.equal(lerCodigoDesafio(simulado.slice(2)).valido, false);
  assert.equal(lerCodigoSimulado(codigo).valido, false);
  for (const ruim of [null, '', 'D-AAAA-AAAA', codigo.slice(0, -1), `D-${codigo.slice(2, 3) === 'Z' ? 'Y' : 'Z'}${codigo.slice(3)}`]) {
    assert.equal(lerCodigoDesafio(ruim).valido, false);
  }
});

test('prazo: vale até o dia da prova do bimestre; sem data cadastrada, vale sempre', () => {
  assert.equal(validoAte(CAL, 1), '2027-04-10');
  assert.equal(validoAte(CAL, 2), null);
  assert.equal(validoAte(undefined, 1), null);
  assert.equal(dentroDoPrazo(CAL, 1, '2027-04-10'), true);
  assert.equal(dentroDoPrazo(CAL, 1, '2027-04-11'), false);
  assert.equal(dentroDoPrazo(CAL, 2, '2030-01-01'), true);
});

test('provas das 3 tentativas: repetíveis, diferentes entre si e no tamanho pedido', () => {
  const conteudo = { questoes: [...qs('A', 30), ...qs('B', 30)], habilidades: HABS };
  const codigo = criarCodigoDesafio(DADOS);
  const ids = [1, 2, 3].map((t) => montarDesafio(conteudo, codigo, t));
  ids.forEach((p, i) => { assert.equal(p.itens.length, 10); assert.equal(p.tentativa, i + 1); assert.equal(p.repetidas, 0); assert.equal(p.codigo, codigo); });
  const todas = ids.flatMap((p) => p.itens.map((x) => x.questao_id));
  assert.equal(new Set(todas).size, 30);
  assert.deepEqual(montarDesafio(conteudo, codigo, 2).itens, ids[1].itens);
});

test('pouco conteúdo: repete o mínimo e conta as repetidas; nenhum conteúdo, null', () => {
  const pouco = { questoes: [...qs('A', 6), ...qs('B', 6)], habilidades: HABS };
  const codigo = criarCodigoDesafio(DADOS);
  const p2 = montarDesafio(pouco, codigo, 2);
  assert.equal(p2.itens.length, 10);
  assert.equal(p2.repetidas, 8);
  assert.equal(new Set(p2.itens.map((i) => i.questao_id)).size, 10);
  assert.equal(montarDesafio({ questoes: [], habilidades: HABS }, codigo, 1), null);
});

test('montarDesafio recusa código inválido e tentativa fora de 1 a 3', () => {
  const conteudo = { questoes: qs('A', 30), habilidades: HABS };
  const codigo = criarCodigoDesafio(DADOS);
  assert.equal(montarDesafio(conteudo, 'D-XXXX-XXXX', 1), null);
  for (const t of [0, 4, 1.5, '1']) assert.equal(montarDesafio(conteudo, codigo, t), null);
  assert.equal(montarDesafio(conteudo, lerCodigoDesafio(codigo), 1).itens.length, 10);
});

test('80%: limite exato libera, abaixo não', () => {
  assert.equal(bateu(8, 10), true);
  assert.equal(bateu(7, 10), false);
  assert.equal(bateu(4, 5), true);
  assert.equal(bateu(0, 0), false);
});

test('estado do aluno: até 3 tentativas, melhor nota, trava depois de liberar', () => {
  const lido = lerCodigoDesafio(criarCodigoDesafio(DADOS));
  let d = novoDesafio(lido);
  assert.equal(tentativasRestantes(d), TENTATIVAS);
  assert.equal(liberou(d), false);
  assert.equal(parAtivo(undefined, CAL, '2027-03-01'), false);
  assert.equal(registrarTentativa(d, { acertos: 3, total: 0, dia: '2027-03-01' }), d);
  d = registrarTentativa(d, { acertos: 5, total: 10, dia: '2027-03-01' });
  d = registrarTentativa(d, { acertos: 7, total: 10, dia: '2027-03-02' });
  assert.equal(melhorNota(d), 0.7);
  assert.equal(podeTentar(d, CAL, '2027-03-03'), true);
  assert.equal(podeTentar(d, CAL, '2027-04-11'), false);
  d = registrarTentativa(d, { acertos: 6, total: 10, dia: '2027-03-03' });
  assert.equal(tentativasRestantes(d), 0);
  assert.equal(podeTentar(d, CAL, '2027-03-04'), false);
  assert.equal(registrarTentativa(d, { acertos: 10, total: 10, dia: '2027-03-04' }), d);
  assert.equal(liberou(d), false);

  let g = registrarTentativa(novoDesafio(lido), { acertos: 8, total: 10, dia: '2027-03-01' });
  assert.equal(liberou(g), true);
  assert.equal(podeTentar(g, CAL, '2027-03-02'), false);
  assert.equal(parAtivo(g, CAL, '2027-04-10'), true);
  assert.equal(parAtivo(g, CAL, '2027-04-11'), false);
  assert.equal(liberou(g), true);
});
