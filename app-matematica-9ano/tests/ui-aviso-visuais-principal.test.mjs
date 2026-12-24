// Aviso da passagem para a Constelação (app principal): quem usava Caderno ou Arquipélago vê uma vez e dispensa.
import test from 'node:test';
import assert from 'node:assert/strict';

const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
const { cartaoNovosVisuais, ligarAvisoVisuais } = await import('../js/ui/aviso-visuais.js');

// Elemento de mentira: guarda os ouvintes de clique e diz se foi removido.
const elemento = (filhos = {}) => ({
  removido: false, ouvintes: {},
  addEventListener(tipo, fn) { this.ouvintes[tipo] = fn; },
  querySelector(seletor) { return filhos[seletor] ?? null; },
  remove() { this.removido = true; }
});

test('principal: sem escolha antiga não há aviso nenhum', () => {
  assert.equal(cartaoNovosVisuais(), '');
});

test('principal: quem usava o Caderno vê o aviso da Constelação uma vez só', () => {
  mem.mat9_visual = 'caderno';
  const html = cartaoNovosVisuais();
  assert.match(html, /data-aviso-passagem/);
  assert.match(html, /a Constelação/);
  const ok = elemento();
  const cartao = elemento({ '[data-aviso-passagem-ok]': ok });
  ligarAvisoVisuais(elemento({ '[data-aviso-passagem]': cartao }));
  ok.ouvintes.click();
  assert.ok(cartao.removido, 'o cartão some ao tocar em Entendi');
  assert.equal(cartaoNovosVisuais(), '', 'e não volta');
});

test('principal: sem cartão de visuais na tela, ligar não faz nada', () => {
  ligarAvisoVisuais(elemento());
});
