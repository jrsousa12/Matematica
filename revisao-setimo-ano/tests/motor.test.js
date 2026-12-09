// Testes dos módulos puros: correção, leitura de números, gerador do relâmpago e banco de questões.
// Rodar: cd revisao-setimo-ano && node --test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerNumero } from '../js/motor/util.js';
import { corrigir } from '../js/motor/corrigir.js';
import { gerarDesafio, _geradores } from '../js/motor/gerador.js';
import { QUESTOES } from '../js/dados/questoes.js';
import { PARES } from '../js/dados/pares-memoria.js';

test('lerNumero entende o jeito brasileiro', () => {
  assert.equal(lerNumero('1.440'), 1440);
  assert.equal(lerNumero('1440,50'), 1440.5);
  assert.equal(lerNumero('R$ 30'), 30);
  assert.equal(lerNumero('30%'), 30);
  assert.equal(lerNumero('0.5'), 0.5);
  assert.equal(lerNumero('abc'), null);
});

test('corrigir cada formato', () => {
  const m = { tipo: 'multipla', alternativas: ['certa', 'b', 'c', 'd'] };
  assert.ok(corrigir(m, 'certa'));
  assert.ok(!corrigir(m, 'b'));
  assert.ok(corrigir({ tipo: 'vf', resposta: false }, false));
  assert.ok(corrigir({ tipo: 'numero', resposta: 1440 }, '1.440,00'));
  assert.ok(!corrigir({ tipo: 'numero', resposta: 3 }, ''));
  const a = { tipo: 'associar', pares: [['x', '1'], ['y', '2']] };
  assert.ok(corrigir(a, ['1', '2']));
  assert.ok(!corrigir(a, ['2', '1']));
});

test('banco de questões: 50 ou mais por tema, níveis 1 a 3, formatos válidos', () => {
  for (const tema of ['regra', 'juros', 'prob']) {
    const qs = QUESTOES.filter((q) => q.tema === tema);
    assert.ok(qs.length >= 50, tema);
    for (const n of [1, 2, 3]) assert.ok(qs.filter((q) => q.nivel === n).length >= 15, `${tema} nível ${n}`);
  }
  assert.equal(new Set(QUESTOES.map((q) => q.id)).size, QUESTOES.length);
  for (const q of QUESTOES) {
    assert.ok(q.explicacao, q.enunciado);
    assert.ok([1, 2, 3].includes(q.nivel), q.id);
    if (q.tipo === 'multipla') assert.equal(new Set(q.alternativas).size, 4, q.enunciado);
    if (q.tipo === 'associar') assert.equal(new Set(q.pares.map((p) => p[1])).size, q.pares.length, q.enunciado);
  }
});

test('pares da memória têm respostas diferentes', () => {
  assert.equal(new Set(PARES.map((p) => p[1])).size, PARES.length);
});

test('gerador: 4 opções diferentes, com a certa entre elas', () => {
  for (let i = 0; i < 2000; i++) {
    const d = gerarDesafio();
    assert.equal(d.opcoes.length, 4, d.texto);
    assert.equal(new Set(d.opcoes).size, 4, d.texto);
    assert.ok(d.opcoes.includes(d.correta), d.texto);
    assert.ok(d.explicacao && d.explicacao.includes(d.correta.replace(/ dias?$/, '')), `explicação sem a resposta: ${d.texto}`);
  }
});

test('gerador: contas certas', () => {
  for (let i = 0; i < 500; i++) {
    const inv = _geradores.inversa(Math.random);
    const [p, dias, novo] = inv.texto.match(/\d+/g).map(Number);
    assert.equal(inv.correta.replace(/\D/g, '') * novo, p * dias, inv.texto);
    const j = _geradores.juros(Math.random);
    const [c, t, m] = j.texto.replace(/\./g, '').match(/\d+/g).map(Number);
    assert.equal(Number(j.correta.replace(/\D/g, '')), (c * t * m) / 100, j.texto);
  }
});

test('motor de revisão passa sem falhas', async () => {
  const { execFileSync } = await import('node:child_process');
  execFileSync('node', [new URL('../ferramentas/conferir-revisao.mjs', import.meta.url).pathname], { stdio: 'pipe' });
});

test('sw.js: ARQUIVOS lista exatamente os arquivos do app', async () => {
  const { readFileSync, readdirSync, statSync } = await import('node:fs');
  const raiz = new URL('..', import.meta.url).pathname;
  const sw = readFileSync(raiz + 'sw.js', 'utf8');
  const listados = [...sw.match(/const ARQUIVOS = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((a) => a !== './');
  const doApp = ['index.html', 'manifest.webmanifest', ...['css', 'icons', 'js'].flatMap((d) =>
    readdirSync(raiz + d, { recursive: true }).map((r) => `${d}/${r}`).filter((r) => statSync(raiz + r).isFile()))];
  assert.deepEqual([...listados].sort(), [...doApp].sort());
});
