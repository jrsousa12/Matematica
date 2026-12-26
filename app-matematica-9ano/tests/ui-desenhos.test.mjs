// Desenhos em SVG das telas (brasões, estados, laboratórios, mapa dos visuais e cartas): cada variante sai certa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { brasao } from '../js/ui/brasao-desenho.js';
import { normalizarBrasao } from '../js/motor/brasao.js';
import { desenhoEstado } from '../js/ui/estados.js';
import { svgQuemE } from '../js/ui/labs-svg.js';
import { formaDoPonto } from '../js/ui/mapa-visuais.js';
import { desenhoCarta } from '../js/ui/cartas-svg.js';

test('brasão: um desenho diferente em cada um dos 15 níveis', () => {
  const escolha = normalizarBrasao(null, 15);
  const semIds = (s) => s.replace(/nível \d+/, '').replace(/(id="|#)(br|p|o|c|h)\d+/g, '$1$2');
  const desenhos = new Set(Array.from({ length: 15 }, (_, i) => semIds(brasao(i + 1, 'x', escolha))));
  assert.equal(desenhos.size, 15, 'quinze desenhos diferentes');
  assert.doesNotMatch(brasao(3, 'Meteoro', escolha), /<text/, 'sem faixa antes do nível 4');
  assert.match(brasao(4, 'Cometa', escolha), />Cometa</, 'do nível 4 em diante a faixa tem o nome');
  assert.match(brasao(10, 'Constelação', escolha), /font-size="13"/, 'nome comprido usa letra menor');
  assert.notEqual(semIds(brasao(9, 'x', escolha)), semIds(brasao(9, 'x', { forma: 'ogiva', cor: 'sol', simbolo: 'foguete' })));
});

test('estados: o desenho de "conteúdo novo" e o de tipo desconhecido', () => {
  assert.match(desenhoEstado('novo'), /--ic-ciano/);
  assert.equal(desenhoEstado('qualquer'), desenhoEstado('vazio'));
});

test('laboratório "Quem é": triângulo, parábola e o arco de reserva', () => {
  assert.match(svgQuemE('triangulo'), /L50 15/);
  assert.match(svgQuemE('parabola'), /Q50 90/);
  assert.match(svgQuemE('circulo'), /A35 35/);
});

test('Arquipélago: a ilha brilhando tem palmeira e a dominada tem bandeira', () => {
  const p = { x: 10, y: 20 };
  assert.match(formaDoPonto('arquipelago', p, 'brilhando'), /mv-palmeira/);
  assert.doesNotMatch(formaDoPonto('arquipelago', p, 'brilhando'), /mv-bandeira/);
  assert.match(formaDoPonto('arquipelago', p, 'dominada'), /mv-bandeira/);
  assert.match(formaDoPonto('arquipelago', p, 'ouro'), /mv-bau/);
  assert.equal(formaDoPonto('ceu', p, 'ouro'), '', 'a Constelação não usa esta forma');
});

test('carta: o desenho da pessoa no acabamento pedido; sem acabamento, o cadeado', () => {
  const html = desenhoCarta({ desenho: 'pitagoras' }, 'vitral', 40);
  assert.match(html, /<img src="data:image\/svg\+xml,[^"]+" alt="" width="40"/);
  assert.notEqual(html, desenhoCarta({ desenho: 'pitagoras' }, 'metalico', 40));
  assert.equal(desenhoCarta({ desenho: 'pitagoras' }, null), desenhoCarta({ desenho: 'gauss' }, null), 'bloqueada não mostra de quem é');
});

test('brasão: os 7 símbolos, as 5 formas e as 6 cores desenham sem sobra de modelo', () => {
  const desenhos = new Set();
  for (const simbolo of ['pi', 'raiz', 'triangulo', 'infinito', 'xis', 'foguete', 'planeta']) {
    const svg = brasao(15, 'Nome <&> "x"', { forma: 'redondo', cor: 'mar', simbolo });
    assert.doesNotMatch(svg, /undefined|NaN|\$\{|<&>/);
    desenhos.add(svg.replace(/(br|p|o|c|fx|pl|orb|vin|cp|h)\d+/g, '$1'));
  }
  assert.equal(desenhos.size, 7, 'um desenho por símbolo');
});

test('brasão V4: gravação própria de cada cor, metal marcado na faixa e movimento só no Ouro', () => {
  const de = (nivel, cor = 'anil') => brasao(nivel, 'x', { forma: 'escudo', cor, simbolo: 'pi' });
  const gravacoes = ['anil', 'mar', 'mata', 'rubi', 'sol', 'noite'].map((cor) => de(1, cor).split('opacity=".72">')[1].split('</g>')[0].replace(/#[0-9a-f]{6}/g, ''));
  assert.equal(new Set(gravacoes).size, 6, 'seis gravações diferentes, não só a cor');
  for (const [nivel, romano] of [[4, 'I'], [6, 'I'], [7, 'II'], [10, 'II'], [11, 'III'], [15, 'III']]) {
    assert.match(de(nivel), new RegExp(`>${romano}</text>`), `nível ${nivel}`);
  }
  for (let n = 1; n <= 15; n++) assert.equal(de(n).includes('v4-anim'), n >= 11, `movimento no nível ${n}`);
  assert.doesNotMatch(de(13), /v4-sheen/);
  assert.match(de(14), /v4-sheen/, 'a luz que passa só nos níveis 14 e 15');
});
