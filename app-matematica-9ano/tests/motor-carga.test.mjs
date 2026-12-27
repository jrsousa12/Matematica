import test from 'node:test';
import assert from 'node:assert/strict';
import { FRASES, avancoDaCarga, situacaoDaCarga } from '../js/motor/carga.js';

test('frase: primeira vez, dia a dia e versão nova', () => {
  assert.equal(situacaoDaCarga(), 'primeira');
  assert.equal(situacaoDaCarga({ versaoVista: '2.38.0' }), 'comum');
  assert.equal(situacaoDaCarga({ abriu: true }), 'comum'); // sem service worker nunca há versão guardada
  assert.equal(situacaoDaCarga({ versaoVista: '2.38.0', versaoAtual: '2.38.0' }), 'comum');
  assert.equal(situacaoDaCarga({ versaoVista: '2.38.0', versaoAtual: '2.39.0' }), 'nova');
  assert.equal(situacaoDaCarga({ versaoAtual: '2.39.0' }), 'primeira');
  for (const s of ['nova', 'comum', 'primeira']) assert.ok(FRASES[s][0]);
});

test('avanço: cresce de etapa em etapa até 1, e os bimestres andam aos poucos', () => {
  const passos = [avancoDaCarga('inicio'), avancoDaCarga('aparelho'), avancoDaCarga('conteudo'),
    avancoDaCarga('bimestres', 0.25), avancoDaCarga('bimestres', 0.5), avancoDaCarga('bimestres'), avancoDaCarga('rotina'), avancoDaCarga('pronto')];
  passos.reduce((antes, v) => { assert.ok(v > antes, `${v} > ${antes}`); return v; }, 0);
  assert.equal(passos.at(-1), 1);
  assert.equal(avancoDaCarga('bimestres', 9), avancoDaCarga('bimestres', 1));
  assert.equal(avancoDaCarga('bimestres', -1), avancoDaCarga('conteudo'));
  assert.equal(avancoDaCarga('nao-existe'), 0);
});
