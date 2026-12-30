// Família única de ícones (U1): cada nome usado no app tem desenho próprio e só usa cores dos tokens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { NOMES_ILUSTRADOS, iconeIlustrado } from '../js/ui/icones-ilustrados.js';
import { iconeStory } from '../js/ui/stories-icones.js';
import { bloco } from '../js/ui/blocos-aba.js';
import { ICONES_CEU } from '../js/ui/icones-ceu.js';
import { NOMES_GRUPOS, grupo } from '../js/ui/ajuste-peca.js';
import { VISUAIS } from '../js/ui/visual.js';

const ler = (arquivo) => readFileSync(new URL(`../js/${arquivo}`, import.meta.url), 'utf8');
const semCorFixa = (svg, nome) => assert.doesNotMatch(svg, /#[0-9a-f]{3,8}\b|undefined|NaN/i, `${nome}: só cores dos tokens`);

test('22 desenhos, todos diferentes, sem cor fixa', () => {
  assert.equal(NOMES_ILUSTRADOS.length, 22);
  const desenhos = NOMES_ILUSTRADOS.map((n) => iconeIlustrado(n));
  assert.equal(new Set(desenhos).size, 22);
  desenhos.forEach((d, i) => semCorFixa(d, NOMES_ILUSTRADOS[i]));
  assert.equal(iconeIlustrado('nome-que-nao-existe'), iconeIlustrado('extras'), 'nome errado mostra a mochila, não um buraco');
});

test('Praticar, Estudar e Perfil só pedem ícones que existem', () => {
  const pedidos = ['praticar', 'estudar', 'perfil'].flatMap((t) => [...ler(`ui/${t}.js`).matchAll(/bloco\(\{[^}]*icone: '(\w+)'/g)].map((m) => m[1]));
  assert.equal(pedidos.length, 14);
  pedidos.forEach((n) => assert.ok(NOMES_ILUSTRADOS.includes(n), n));
  assert.match(bloco({ href: '#/x', icone: 'lab', titulo: 'T' }), /bloco-aba__icone"><svg class="ilustra/);
});

test('stories: todo assunto tem o seu desenho; o que é do app sai igual', () => {
  const nomes = new Set([...ler('motor/stories.js').matchAll(/'(raio|escudo|trofeu|prancheta|envio|alvo|grafico|calendario|lapis|celular|estrela)'/g)].map((m) => m[1]));
  assert.equal(nomes.size, 11);
  const desenhos = [...nomes].map((n) => iconeStory(n, 'c'));
  assert.equal(new Set(desenhos).size, 11);
  desenhos.forEach((d) => semCorFixa(d, 'story'));
  assert.equal(iconeStory('escudo', 'c'), iconeIlustrado('chefao', 'c'));
  assert.equal(iconeStory('outro', 'c'), iconeStory('estrela', 'c'));
});

test('barra de baixo: os cinco botões da Constelação usam a família nova', () => {
  const { icones } = VISUAIS.ceu;
  assert.deepEqual(Object.keys(icones), ['inicio', 'mapa', 'raio', 'livro', 'perfil']);
  assert.equal(icones.raio, iconeIlustrado('raio'));
  assert.equal(icones.livro, iconeIlustrado('licoes'));
});

test('ícones pequenos: 18 diferentes, só com cores dos tokens e sem atributo repetido (que apagava o contorno)', () => {
  const nomes = Object.keys(ICONES_CEU);
  assert.equal(nomes.length, 18);
  assert.equal(new Set(Object.values(ICONES_CEU)).size, 18);
  for (const n of nomes) {
    semCorFixa(ICONES_CEU[n], n);
    for (const [peca] of ICONES_CEU[n].matchAll(/<[a-z][^>]*>/g)) {
      const atributos = [...peca.matchAll(/ ([a-z-]+)="/gi)].map((m) => m[1]);
      assert.equal(new Set(atributos).size, atributos.length, `${n}: ${peca}`);
    }
  }
});

test('todo ícone pequeno pedido pelo nome existe', () => {
  const pedidos = readdirSync(new URL('../js/ui/', import.meta.url), { recursive: true }).filter((a) => a.endsWith('.js'))
    .flatMap((a) => [...ler(`ui/${a.replaceAll('\\', '/')}`).matchAll(/ICONES(?:_CEU)?\.(\w+)/g)].map((m) => m[1]));
  assert.ok(pedidos.length > 40);
  pedidos.filter((n) => n !== 'voltar').forEach((n) => assert.ok(ICONES_CEU[n], n)); // a seta de voltar é de linha
});

test('Configurações: 6 grupos com desenho; grupo sem conteúdo não aparece', () => {
  assert.equal(NOMES_GRUPOS.length, 6);
  const topos = NOMES_GRUPOS.map((n) => grupo(n, 'T', 'x'));
  assert.equal(new Set(topos).size, 6);
  topos.forEach((t) => semCorFixa(t, 'grupo'));
  assert.equal(grupo('som', 'T', ''), '');
});
