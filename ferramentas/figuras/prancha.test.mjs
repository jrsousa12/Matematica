// Prancha de referência (Fase 6, passo 6.1b2): a foto sai em WebP, com todas as famílias e todos os moldes listados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MOLDES } from '../../app-matematica-9ano/js/figuras/figuras.js';
import { lerWebp } from '../conteudo/regras-imagem.mjs';
import { montarPrancha, fotografarPrancha, textosQueFaltam, LARGURA } from './prancha.mjs';

test('a prancha tem uma seção por família e só moldes que existem', () => {
  const { html, familias } = montarPrancha();
  for (const [nome, moldes] of familias) {
    assert.ok(html.includes(`<h2>${nome}</h2>`), nome);
    moldes.forEach((m) => { assert.ok(MOLDES[m], m); assert.ok(html.includes(`<b>${m}</b>`), m); });
  }
  assert.equal((html.match(/<svg /g) ?? []).length, familias.flatMap(([, m]) => m).length);
});

test('a foto sai em WebP de verdade, com a largura da prancha e mais alta que larga', async () => {
  const destino = join(mkdtempSync(join(tmpdir(), 'mat9-prancha-')), 'sub', 'prancha.webp');
  const r = await fotografarPrancha(destino);
  const w = lerWebp(readFileSync(destino));
  assert.equal(w.erro, undefined);
  assert.equal(w.largura, LARGURA);
  assert.equal(r.largura, LARGURA);
  assert.ok(w.altura > w.largura, 'a folha é comprida');
  assert.ok(r.bytes > 20 * 1024);
});

test('prancha recusa molde sem desenho e acusa o que não aparece no texto da página', (t) => {
  const exemplo = MOLDES.angulo.exemplo;
  MOLDES.angulo.exemplo = {};
  t.after(() => { MOLDES.angulo.exemplo = exemplo; });
  assert.throws(() => montarPrancha(), /molde angulo sem desenho/);
  assert.deepEqual(textosQueFaltam('Triângulos x triangulo', [['Triângulos', ['triangulo', 'poligono']]]), ['poligono']);
  assert.deepEqual(textosQueFaltam('tudo', []), []);
});
