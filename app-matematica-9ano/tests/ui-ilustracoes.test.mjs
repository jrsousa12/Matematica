// Ilustrações SVG dos visuais e do Chefão, e o cartão do mini-simulado na Início: cada variante e cada ramo saem certos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';

instalarBancoFalso();
const { rabiscoCadernoSvg, ilhaTopoSvg, previaVisualSvg } = await import('../js/ui/visuais-ilustra.js');
const { svgChefao, svgTrofeu } = await import('../js/ui/chefao-svg.js');
const { cardMini, cardMiniHoje } = await import('../js/ui/home-simulado.js');

test('rabisco do Caderno: a fração 2/3 = 6/9 desenhada', () => {
  const svg = rabiscoCadernoSvg();
  assert.match(svg, /class="caderno-rabisco"/);
  assert.equal((svg.match(/<line /g) || []).length, 2, 'duas barras de fração');
  assert.match(svg, />6<\/text>/);
});

test('ilha do topo do Arquipélago: bimestre, nome e as duas ilhas na neblina', () => {
  const svg = ilhaTopoSvg(1, 'Números');
  assert.match(svg, /aria-label="Ilha 1: Números"/);
  assert.match(svg, /2 e 3 na neblina/, 'depois da 1 vêm a 2 e a 3');
  assert.match(ilhaTopoSvg(3, 'Geometria'), /4 e 2 na neblina/, 'na 3, depois do 4 a neblina volta para a 2');
  assert.match(ilhaTopoSvg(4, 'Dados'), /1 e 2 na neblina/, 'na 4, recomeça em 1 e 2');
  assert.match(ilhaTopoSvg(), /Ilha 1 · Números/, 'sem argumentos usa a ilha 1');
});

test('prévia de cada visual: Caderno, Arquipélago e Constelação são desenhos diferentes', () => {
  const caderno = previaVisualSvg('caderno');
  const ilhas = previaVisualSvg('arquipelago');
  const ceu = previaVisualSvg('ceu');
  assert.equal(new Set([caderno, ilhas, ceu]).size, 3);
  assert.match(caderno, /#fdfaf0/, 'folha de caderno');
  assert.match(ilhas, /#0270b0/, 'mar');
  assert.match(ceu, /#1b1160/, 'céu da noite');
  assert.equal(previaVisualSvg('qualquer'), ceu, 'id desconhecido cai na Constelação');
});

test('Chefão: um desenho por bimestre, e bimestre desconhecido cai no 1', () => {
  const desenhos = new Set([1, 2, 3, 4].map((b) => svgChefao(b)));
  assert.equal(desenhos.size, 4);
  assert.match(svgChefao(1), /^<svg viewBox="0 0 64 64"/);
  assert.equal(svgChefao(9), svgChefao(1));
});

test('troféu: conquistado fica mais forte que o que falta', () => {
  assert.match(svgTrofeu(true), /opacity="0\.28"/);
  assert.match(svgTrofeu(false), /opacity="0\.1"/);
});

test('mini-simulado na Início: só aparece quando dá para fazer agora', () => {
  const pronto = { semLiberacao: false, podeMissao: true, sessaoEmAndamento: false, sessoesHoje: 1 };
  assert.match(cardMiniHoje(pronto, true), /data-simulado="mini"/, 'livre e missão de hoje feita: aparece');
  assert.equal(cardMiniHoje(pronto, false), '', 'mini da semana já feito: some da Início');
  assert.equal(cardMiniHoje({ ...pronto, sessoesHoje: 0 }, true), '', 'sem missão de hoje: some da Início');
  assert.match(cardMini({ ...pronto, sessoesHoje: 0 }, true), /depois da missão de hoje/, 'mas em Praticar explica o motivo');
});
