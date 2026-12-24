// Desenhos em SVG das telas (brasões, estados, laboratórios, mapa dos visuais e cartas): cada variante sai certa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { brasao } from '../js/ui/brasoes.js';
import { desenhoEstado } from '../js/ui/estados.js';
import { svgQuemE } from '../js/ui/labs-svg.js';
import { formaDoPonto } from '../js/ui/mapa-visuais.js';
import { desenhoCarta } from '../js/ui/cartas-svg.js';

test('brasão: um desenho por nome de nível, do 1 ao 10', () => {
  const desenhos = new Set([1, 3, 5, 7, 9].map((n) => brasao(n, 'x').replace(/nível \d+/, '')));
  assert.equal(desenhos.size, 5, 'cinco desenhos diferentes');
  assert.match(brasao(7, 'Constelação'), /M30 66L48 38 70 56/, 'nível 7 desenha a constelação');
  assert.match(brasao(10, 'Galáxia'), /var\(--ic-roxo/, 'nível 10 desenha a galáxia');
  assert.match(brasao(99, 'Galáxia'), /var\(--ic-roxo/, 'acima de 10 fica na galáxia');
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

test('carta com imagem do professor: usa a imagem, com o endereço protegido', () => {
  const html = desenhoCarta({ imagem: 'a"b.png' }, true, 40);
  assert.match(html, /<img src="a&quot;b\.png"/);
  assert.match(html, /width="40"/);
  const presa = desenhoCarta({ imagem: 'a.png' }, false);
  assert.doesNotMatch(presa, /<img/, 'bloqueada não mostra a imagem');
  assert.match(presa, />\?<\/text>/, 'e mostra a interrogação');
});
