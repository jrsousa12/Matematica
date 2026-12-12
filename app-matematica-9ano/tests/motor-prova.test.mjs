// Provas do ano: contagem regressiva (F5.1) e plano da véspera (F5.2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { proximaProva, faseDaProva, mostrarContagem, textoFaltam, habilidadesParaRever } from '../js/motor/prova.js';

const cal = { provas: [
  { id: 'b1', nome: 'Prova do 1º bimestre', bimestre: 1, data: '2027-04-20' },
  { id: 'b2', nome: 'Prova do 2º bimestre', bimestre: 2, data: '2027-06-30' },
  { id: 'x', nome: 'sem data' }, { id: 'y', nome: 'data torta', data: '20/04/2027' }
] };

test('a próxima prova é a mais perto que não passou; hoje conta', () => {
  assert.equal(proximaProva(cal, '2027-04-17').faltam, 3);
  assert.equal(proximaProva(cal, '2027-04-20').faltam, 0);
  assert.equal(proximaProva(cal, '2027-04-21').id, 'b2');
  assert.equal(proximaProva(cal, '2027-07-01'), null);
  assert.equal(proximaProva(null, '2027-04-17'), null);
  assert.equal(proximaProva({}, '2027-04-17'), null);
});

test('fase, janela da contagem e textos', () => {
  assert.deepEqual([0, 1, 2].map(faseDaProva), ['dia', 'vespera', 'contagem']);
  assert.equal(mostrarContagem({ faltam: 21 }), true);
  assert.equal(mostrarContagem({ faltam: 22 }), false);
  assert.equal(mostrarContagem(null), false);
  assert.equal(textoFaltam({ nome: 'a Prova X', faltam: 3 }), 'Faltam 3 dias para a Prova X');
  assert.equal(textoFaltam({ nome: 'a Prova X', faltam: 1 }), 'Falta 1 dia para a Prova X');
  assert.equal(textoFaltam({ nome: 'a Prova X', faltam: 0 }), 'Hoje é a Prova X');
});

test('habilidades para rever: do bimestre da prova, menor acerto primeiro, só abertas', () => {
  const hs = [{ codigo: 'A', bimestre: 1, ordem: 1 }, { codigo: 'B', bimestre: 1, ordem: 2 }, { codigo: 'C', bimestre: 1, ordem: 3 },
    { codigo: 'D', bimestre: 1, ordem: 4 }, { codigo: 'E', bimestre: 2, ordem: 1 }, { codigo: 'F', bimestre: 1, ordem: 5 }];
  const ult = (...c) => c.map((correta) => ({ correta, peso: 1 }));
  const dominio = [{ habilidade: 'A', ultimas: ult(true, true) }, { habilidade: 'B', ultimas: ult(false, false) },
    { habilidade: 'C', ultimas: ult(true, false) }, { habilidade: 'E', ultimas: ult(false) }];
  const liberadas = ['A', 'B', 'C', 'D', 'E'].map((codigo) => ({ codigo }));
  const r = habilidadesParaRever({ habilidades: hs, dominio, liberadas }, { bimestre: 1 });
  assert.deepEqual(r.map((h) => h.codigo), ['B', 'C', 'D']); // B 0%, C e D 50% (D sem respostas), A fica de fora pelo limite de 3
  const todas = habilidadesParaRever({ habilidades: hs, dominio, liberadas }, { bimestre: null }, 10);
  assert.deepEqual(todas.map((h) => h.codigo).sort(), ['A', 'B', 'C', 'D', 'E']); // F está fechada
});
