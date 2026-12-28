// Símbolos das habilidades (U3): toda habilidade do app tem o seu, sem repetir, com as cores dos tokens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CODIGOS_COM_SIMBOLO, cabecaHabilidade, seloDoEstado, simboloHabilidade } from '../js/ui/simbolos-habilidade.js';

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const { habilidades } = JSON.parse(ler('js/data/2027/indice.json'));

test('as habilidades do app e os símbolos são os mesmos, um desenho para cada', () => {
  assert.deepEqual([...CODIGOS_COM_SIMBOLO].sort(), habilidades.map((h) => h.codigo).sort());
  const desenhos = CODIGOS_COM_SIMBOLO.map((c) => simboloHabilidade(c));
  assert.equal(new Set(desenhos).size, habilidades.length);
  desenhos.forEach((d, i) => assert.doesNotMatch(d, /#[0-9a-f]{3,8}\b|undefined|NaN/i, CODIGOS_COM_SIMBOLO[i]));
});

test('a cor é a da área, e as cinco existem nos tokens', () => {
  const tokens = ler('css/tokens.css');
  for (const [codigo, area] of [['9N1.1', 'n'], ['9A1.1', 'a'], ['9G1.1', 'g'], ['9M2.1', 'm'], ['9E1.1', 'e']]) {
    assert.match(simboloHabilidade(codigo), new RegExp(`var\\(--area-${area}\\)`));
    assert.match(tokens, new RegExp(`--area-${area}: #`));
  }
});

test('código sem desenho mostra "?"', () => assert.match(simboloHabilidade('X1'), /--area-n.*>\?<\/text>/));

test('selo: um para cada situação; aberta e a de agora ficam sem', () => {
  const selos = ['ouro', 'feito', 'pratica', 'fechada'].map(seloDoEstado);
  assert.equal(new Set(selos).size, 4);
  selos.forEach((s) => assert.doesNotMatch(s, /undefined|#[0-9a-f]{3}/i));
  assert.equal(seloDoEstado('aberta') + seloDoEstado('agora'), '');
});

test('cabeça da lista: nome curto e código; sem nome curto, o título protegido', () => {
  assert.match(cabecaHabilidade('9G2.4', 'Pitágoras e relações métricas'), />Pitágoras<.*<small>9G2\.4</s);
  assert.match(cabecaHabilidade('X1', '<b>'), /&lt;b&gt;/);
});
