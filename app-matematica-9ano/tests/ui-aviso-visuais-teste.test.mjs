// Aviso "Novos visuais: quer conhecer?" (app de teste): aparece até o aluno conhecer ou dispensar.
import test from 'node:test';
import assert from 'node:assert/strict';

const mem = {};
globalThis.location = { pathname: '/Matematica/teste/' };
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
const { cartaoNovosVisuais, ligarAvisoVisuais } = await import('../js/ui/aviso-visuais.js');

const elemento = (filhos = {}) => ({
  removido: false, ouvintes: {},
  addEventListener(tipo, fn) { this.ouvintes[tipo] = fn; },
  querySelector(seletor) { return filhos[seletor] ?? null; },
  remove() { this.removido = true; }
});

test('teste: o cartão mostra a prévia dos dois visuais', () => {
  const html = cartaoNovosVisuais();
  assert.match(html, /data-aviso-visuais/);
  assert.equal((html.match(/<figure>/g) || []).length, 2, 'uma prévia por visual');
  assert.doesNotMatch(html, /Caderno/, 'o Caderno de campo foi excluído');
  assert.match(html, /href="#\/visual"/);
});

test('teste: "Conhecer" marca como visto, e "Agora não" também tira o cartão', () => {
  const conhecer = elemento();
  const dispensa = elemento();
  const cartao = elemento({ '[data-aviso-visuais-conhecer]': conhecer, '[data-aviso-visuais-dispensa]': dispensa });
  ligarAvisoVisuais(elemento({ '[data-aviso-visuais]': cartao }));
  conhecer.ouvintes.click();
  assert.equal(cartaoNovosVisuais(), '', 'depois de conhecer, não volta');
  assert.equal(cartao.removido, false, 'conhecer navega para a tela dos visuais, sem tirar o cartão aqui');
  delete mem.teste_mat9_aviso_visuais;
  for (const k of Object.keys(mem)) delete mem[k];
  assert.match(cartaoNovosVisuais(), /data-aviso-visuais/, 'sem marca, volta a aparecer');
  dispensa.ouvintes.click();
  assert.ok(cartao.removido, 'o cartão some ao dispensar');
  assert.equal(cartaoNovosVisuais(), '');
});

test('teste: quem já escolheu um visual não vê o aviso', () => {
  for (const k of Object.keys(mem)) delete mem[k];
  mem.teste_mat9_visual = 'arquipelago';
  assert.equal(cartaoNovosVisuais(), '');
});
