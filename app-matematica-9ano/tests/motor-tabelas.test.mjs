// Tabelas interativas (F10.7).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TABELAS } from '../js/motor/tabelas.js';

const texto = (celula) => celula.map((x) => x.t).join('');
const marcado = (celula) => celula.filter((x) => x.d).map((x) => x.t).join('');

test('potências de 10: zeros pintados, expoente negativo com vírgula', () => {
  const l = TABELAS.potencias10.linhas();
  const por = (e) => l[e + 3];
  assert.equal(texto(por(0)[1]), '1');
  assert.equal(texto(por(3)[1]), '1000'); assert.equal(marcado(por(3)[1]), '000');
  assert.equal(texto(por(-2)[1]), '0,01'); assert.equal(marcado(por(-2)[1]), '0');
  assert.equal(texto(por(-1)[1]), '0,1');
  assert.equal(texto(por(-3)[0]), '10⁻³');
  assert.equal(l.length, 10);
});

test('quadrados: o quadrado e a raiz batem, a raiz fica pintada', () => {
  for (const [i, linha] of TABELAS.quadrados.linhas().entries()) {
    const n = i + 1;
    assert.equal(texto(linha[1]), `${n}² = ${n * n}`);
    assert.equal(texto(linha[2]), `√${n * n} = ${n}`);
    assert.equal(marcado(linha[2]), String(n));
  }
});
