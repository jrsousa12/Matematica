// Visual V6: nomes dos níveis por visual e escolha guardada (sem navegador: localStorage ausente cai no padrão).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerVisual, gravarVisual, VISUAL_PADRAO } from '../js/db/preferencias.js';
import { nomeDoNivel, palavra } from '../js/ui/visual.js';

test('um nome para cada um dos 15 níveis', () => {
  for (const visual of ['ceu', 'arquipelago']) {
    const nomes = Array.from({ length: 15 }, (_, i) => nomeDoNivel(i + 1, visual));
    assert.equal(new Set(nomes).size, 15);
  }
  assert.equal(nomeDoNivel(1, 'ceu'), 'Poeira');
  assert.equal(nomeDoNivel(15, 'ceu'), 'Universo');
  assert.equal(nomeDoNivel(99, 'ceu'), 'Universo');
  assert.equal(nomeDoNivel(0, 'ceu'), 'Poeira');
});

test('visual desconhecido usa a Constelação', () => {
  assert.equal(palavra('voltar', 'nada'), 'Voltar ao céu');
  assert.equal(lerVisual(), VISUAL_PADRAO);
  assert.equal(gravarVisual('ilhas'), 'ceu');
});

test('aviso dos visuais novos: sem localStorage (bloqueado ou ausente) não aparece', async () => {
  const { mostrarAvisoVisuais } = await import('../js/db/preferencias.js');
  assert.equal(mostrarAvisoVisuais(), false);
});

test('P1e: Arquipélago só no app de teste; avisos sem localStorage não aparecem', async () => {
  const { visuaisLiberados, IDS_VISUAIS, mostrarAvisoPassagem, mostrarAvisoVisuais, marcarAvisoPassagem } = await import('../js/db/preferencias.js');
  assert.deepEqual(visuaisLiberados(false), ['ceu']);
  assert.deepEqual(visuaisLiberados(true), IDS_VISUAIS);
  assert.deepEqual(IDS_VISUAIS, ['ceu', 'arquipelago'], 'o Caderno de campo foi excluído');
  assert.equal(mostrarAvisoPassagem(true), false, 'no app de teste não há passagem');
  assert.equal(mostrarAvisoPassagem(false), false, 'sem localStorage');
  assert.equal(mostrarAvisoVisuais(false), false, 'no principal não há "Novos visuais"');
  assert.equal(mostrarAvisoVisuais(true), false, 'sem localStorage');
  assert.doesNotThrow(() => marcarAvisoPassagem());
});

test('armazenamento bloqueado: letra, tema e céu caem no padrão', async () => {
  const { lerLetra, lerTema } = await import('../js/db/preferencias.js');
  const { lerCeu } = await import('../js/db/preferencias.js');
  const antes = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => { throw new Error('bloqueado'); }, setItem: () => {} };
  try {
    assert.equal(lerLetra(), 'normal');
    assert.equal(lerTema(), 'auto');
    assert.equal(lerCeu(), 'escuro');
  } finally {
    if (antes === undefined) delete globalThis.localStorage; else globalThis.localStorage = antes;
  }
});
