// Acabamentos das figurinhas e das cartas (V4): regras e desenhos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACABAMENTOS, nivelDaFigurinha, nivelDaCarta, acertosDoNivel, proximoDaCarta, acabamentoAtual, normalizarEscolhas } from '../js/motor/acabamentos.js';
import { FIGURINHAS, CARTAS, svgDaFigurinha, svgDaCarta, comoImagem, comoDesenhoVivo } from '../js/ui/colecao/desenhar.js';
import { sombraCarta, sombraFigurinha } from '../js/ui/colecao/sombra.js';

const dados = (f) => JSON.parse(readFileSync(new URL(`../js/data/${f}`, import.meta.url), 'utf8'));

test('figurinha: bronze, prata e ouro dão Vibrante, Vitral e Metálico; sem medalha não ganha', () => {
  assert.deepEqual([null, 'bronze', 'prata', 'ouro'].map((medalha) => nivelDaFigurinha({ medalha, situacao: 'pratica' })), [0, 1, 2, 3]);
  assert.equal(nivelDaFigurinha(undefined), 0);
  assert.equal(nivelDaFigurinha({ situacao: 'dominada', medalha: null }), 2, 'dominada em dados antigos vale prata');
  assert.equal(nivelDaFigurinha({ situacao: 'reforco', medalha: 'ouro' }), 3, 'caiu para reforço: não perde o acabamento');
});

test('carta: 1×, 1,5× e 2× a meta, arredondando para cima', () => {
  assert.deepEqual([9, 10, 14, 15, 19, 20].map((a) => nivelDaCarta(10, a)), [0, 1, 1, 2, 2, 3]);
  assert.equal(acertosDoNivel(25, 2), 38);
  assert.deepEqual([37, 38].map((a) => nivelDaCarta(25, a)), [1, 2]);
  assert.equal(acertosDoNivel(1000, 3), 2000);
});

test('carta do baú: Vibrante antes da meta, e segue a mesma régua depois', () => {
  assert.equal(nivelDaCarta(500, 3, true), 1);
  assert.equal(nivelDaCarta(500, 750, true), 2);
});

test('próximo acabamento da carta: nome e quantos acertos faltam; null no Metálico', () => {
  const p = (...a) => { const r = proximoDaCarta(...a); return r && [r.id, r.faltam]; };
  assert.deepEqual(p(10, 4), ['vibrante', 6]);
  assert.deepEqual(p(10, 12), ['vitral', 3]);
  assert.deepEqual(p(10, 0, true), ['vitral', 15]);
  assert.equal(p(10, 20), null);
});

test('acabamento que aparece: o escolhido, se já foi ganho; senão o maior', () => {
  assert.equal(acabamentoAtual(3, 'vibrante'), 'vibrante');
  assert.equal(acabamentoAtual(1, 'metalico'), 'vibrante', 'escolha ainda não ganha não vale');
  assert.equal(acabamentoAtual(2), 'vitral');
  assert.equal(acabamentoAtual(2, 'inventado'), 'vitral');
  assert.equal(acabamentoAtual(0, 'vibrante'), null);
});

test('escolhas guardadas: só entram acabamentos que existem; dado estragado vira vazio', () => {
  assert.deepEqual(normalizarEscolhas({ c01: 'vitral', '9N1.5': 'ouro' }), { c01: 'vitral' });
  assert.deepEqual([undefined, null, 'x', 3].map(normalizarEscolhas), [{}, {}, {}, {}]);
});

test('um desenho para cada habilidade e para cada carta, sem sobra', () => {
  const codigos = dados('2027/indice.json').habilidades.map((h) => h.codigo);
  assert.deepEqual(Object.keys(FIGURINHAS).sort(), [...codigos].sort());
  assert.deepEqual(Object.keys(CARTAS).sort(), dados('cartas.json').cartas.map((c) => c.desenho).sort());
});

test('todo desenho sai inteiro nos 3 acabamentos: sem texto, sem valor vazio e com todas as cores definidas', () => {
  const vistos = new Set();
  const todos = [...Object.keys(FIGURINHAS).map((k) => [k, svgDaFigurinha]), ...Object.keys(CARTAS).map((k) => [k, svgDaCarta])];
  for (const [chave, desenhar] of todos) for (const { id } of ACABAMENTOS) {
    const svg = desenhar(chave, id);
    assert.doesNotMatch(svg, /undefined|NaN|<text|<script|\son\w+=/, `${chave} ${id}`);
    const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${chave} ${id}: id repetido`);
    for (const [, alvo] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(alvo), `${chave} ${id}: falta ${alvo}`);
    vistos.add(svg);
  }
  assert.equal(vistos.size, todos.length * 3, 'nenhum desenho repetido');
  assert.equal(svgDaFigurinha('9X9.9', 'vitral') + svgDaCarta('ninguem', 'vitral'), '');
});

test('parado, sai a faixa de luz; vivo, ela fica e o desenho ganha a classe do movimento', () => {
  for (const id of ['vitral', 'metalico']) for (const svg of [svgDaFigurinha('9N1.5', id), svgDaCarta('gauss', id)]) {
    const parado = decodeURIComponent(comoImagem(svg));
    assert.match(svg, /anim-faixa/);
    assert.doesNotMatch(parado, /anim-faixa/);
    assert.equal(parado.split('<g').length, parado.split('</g>').length, 'nenhum grupo aberto');
    assert.match(comoDesenhoVivo(svg, 'colecao-viva'), /^<svg class="colecao-viva" aria-hidden="true" [^]*anim-faixa/);
  }
});

test('todo movimento dos desenhos existe no css/colecao-viva.css', () => {
  const css = readFileSync(new URL('../css/colecao-viva.css', import.meta.url), 'utf8');
  const usadas = new Set(['vitral', 'metalico'].flatMap((id) => [svgDaFigurinha('9N1.5', id), svgDaCarta('gauss', id)])
    .flatMap((svg) => [...svg.matchAll(/class="(anim-\w+)/g)].map((m) => m[1])));
  assert.equal(usadas.size, 7);
  for (const c of usadas) assert.ok(css.includes(`.${c}`), `falta ${c}`);
});

test('a imagem leva o SVG dentro do próprio endereço', () => {
  const svg = sombraFigurinha('9N1.5');
  assert.equal(decodeURIComponent(comoImagem(svg).replace('data:image/svg+xml,', '')), svg);
});

test('bloqueadas: cada carta e figurinha tem a sua própria sombra, nunca igual ao desenho ganho', () => {
  const sombras = [...Object.keys(CARTAS).map(sombraCarta), ...Object.keys(FIGURINHAS).map(sombraFigurinha)];
  assert.equal(sombras.length, 78);
  assert.equal(new Set(sombras).size, 78);
  for (const s of sombras) {
    assert.match(s, /filter="url\(#d_s\)"/);
    assert.doesNotMatch(s, /undefined|NaN/);
  }
  assert.equal(sombraCarta('nao-existe') + sombraFigurinha('9X1.1'), '');
});
