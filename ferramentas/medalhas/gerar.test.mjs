// Gerador das medalhas das conquistas: enxuga, troca ids, acha o lugar parado das bolinhas e acusa desenho quebrado.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GRUPOS_BADGES } from '../../app-matematica-9ano/js/motor/conquistas-lista.js';
import { desenhoConquista } from '../../materiais/medalhas-v3-3/conquistas-desenho.mjs';
import { arquivosDasMedalhas, enxugar } from './gerar.mjs';

test('enxugar: tira comentário e espaço, usa a letra do app e encurta os ids', () => {
  const svg = enxugar(`<svg> <!-- nota -->
    <linearGradient id="abc12"/> <rect fill="url(#abc12)" /> <use href="#abc12"/>
    <text x="1" font-family="Georgia, serif" font-weight="700">10</text></svg>`);
  assert.equal(svg, '<svg><linearGradient id="§0"/><rect fill="url(#§0)"/><use href="#§0"/><text x="1" class="conquista__numero">10</text></svg>');
});

test('enxugar: desenho que usa um gradiente que não existe é recusado', () => {
  assert.throws(() => enxugar('<svg><rect fill="url(#sumiu)"/></svg>'), /sumiu/);
});

test('bolinha que gira: guarda o lugar e a opacidade do começo da volta', () => {
  const orbe = (inicio) => enxugar(`<g><g opacity="0"><animate attributeName="opacity" dur="10.0s" repeatCount="indefinite" begin="-${inicio}s" values="0;0;0.88;0.88;0"/><circle/></g><animateMotion dur="10.0s" path="M 40 0 A 40 10 0 1 1 -40 0"/></g>`);
  assert.match(orbe('2.50'), /^<g data-parado="translate\(0\.0 10\.0\)"><g opacity="0">/);
  assert.match(orbe('7.50'), /^<g data-parado="translate\(-0\.0 -10\.0\)"><g opacity="0\.88">/);
});

test('os arquivos do app estão em dia com o desenho', () => {
  for (const [grupo, texto] of Object.entries(arquivosDasMedalhas(desenhoConquista, GRUPOS_BADGES))) {
    // o contador do desenho anda a cada uso, mas os ids curtos saem sempre iguais
    assert.ok(readFileSync(new URL(`../../app-matematica-9ano/js/ui/medalhas/${grupo}.js`, import.meta.url), 'utf8') === texto, `${grupo}: rodar node ferramentas/gerar-medalhas.mjs`);
  }
});
