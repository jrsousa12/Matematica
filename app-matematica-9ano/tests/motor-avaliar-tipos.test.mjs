// Etapa 6: correção dos tipos novos e embaralhamento (funções puras).
import test from 'node:test';
import assert from 'node:assert/strict';
import { avaliarResposta, respostaCerta, respostaDada } from '../js/motor/avaliar.js';
import { embaralhar, ordemInicial, colunasPares } from '../js/motor/embaralhar.js';

const ord = { id: 't_ord', tipo: 'ordenar', correta: ['-2', '0', '1/2', '3'] };
const par = { id: 't_par', tipo: 'ligar_pares', correta: [['x+1=3', '2'], ['2x=8', '4'], ['x-5=0', '5']] };
const gui = { id: 't_gui', tipo: 'calculo_guiado', passos: ['a', 'b'], correta: ['3/4', '0,5'], formas: [null, 'decimal'] };
const lac = { id: 't_lac', tipo: 'lacuna', alternativas: ['2', '4', '6', '8'], correta: 'B', explicacao_alternativas: { A: 'não é 2', C: 'x', D: 'y' } };
const ana = { id: 't_ana', tipo: 'analise_erro', linhas: ['l1', 'l2', 'l3'], correta: 2, explicacao_alternativas: { 1: 'a linha 1 está certa' } };

test('ordenar: só a ordem exata é certa', () => {
  assert.equal(avaliarResposta(ord, ['-2', '0', '1/2', '3']).correta, true);
  const e = avaliarResposta(ord, ['0', '-2', '1/2', '3']);
  assert.equal(e.correta, false);
  assert.equal(e.resposta, '0 | -2 | 1/2 | 3');
  assert.equal(respostaCerta(ord), '-2 → 0 → 1/2 → 3');
});

test('ligar pares: vale em qualquer ordem de resposta, mas todos os pares têm de bater', () => {
  assert.equal(avaliarResposta(par, [['x-5=0', '5'], ['x+1=3', '2'], ['2x=8', '4']]).correta, true);
  assert.equal(avaliarResposta(par, [['x+1=3', '2'], ['2x=8', '5'], ['x-5=0', '4']]).correta, false);
  assert.equal(avaliarResposta(par, [['x+1=3', '2']]).correta, false);
  assert.equal(respostaDada(par, [['x+1=3', '2']]), 'x+1=3 ↔ 2');
});

test('cálculo guiado: cada passo é conferido como número', () => {
  assert.equal(avaliarResposta(gui, ['6/8', '0,5']).correta, true);       // 6/8 vale 3/4
  assert.equal(avaliarResposta(gui, ['0,75', '0.5']).correta, true);
  const e = avaliarResposta(gui, ['3/4', '1/2']);                          // o passo 2 pede decimal
  assert.equal(e.correta, false);
  assert.match(e.motivo, /passo 2/);
  assert.equal(avaliarResposta(gui, ['3/4', 'abc']).lida, false);          // texto que não é número: não conta erro
});

test('lacuna e análise do erro: uma escolha, com o motivo de cada errada', () => {
  assert.equal(avaliarResposta(lac, 'B').correta, true);
  assert.equal(avaliarResposta(lac, 'A').motivo, 'não é 2');
  assert.equal(avaliarResposta(ana, '2').correta, true);
  assert.equal(avaliarResposta(ana, '1').motivo, 'a linha 1 está certa');
  assert.equal(respostaCerta(ana), 'linha 2');
});

test('embaralhar: mesma semente, mesma ordem; nunca começa na ordem certa', () => {
  assert.deepEqual(embaralhar([1, 2, 3, 4, 5], 'x'), embaralhar([1, 2, 3, 4, 5], 'x'));
  for (let i = 0; i < 60; i += 1) {
    const q = { ...ord, id: `q${i}` };
    const ini = ordemInicial(q);
    assert.deepEqual([...ini].sort(), [...q.correta].sort());
    assert.notDeepEqual(ini, q.correta);
    const { esquerda, direita } = colunasPares({ ...par, id: `p${i}` });
    assert.deepEqual([...direita].sort(), ['2', '4', '5']);
    assert.notDeepEqual(direita, esquerda.map((e) => par.correta.find((p) => p[0] === e)[1]));
  }
});
