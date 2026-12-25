// Visual V6: nomes dos níveis por visual e escolha guardada (sem navegador: localStorage ausente cai no padrão).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerVisual, gravarVisual, VISUAL_PADRAO } from '../js/db/preferencias.js';
import { nomeDoNivel, palavra } from '../js/ui/visual.js';

test('os 10 níveis viram 5 nomes, 2 níveis cada', () => {
  const nomes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => nomeDoNivel(n, 'ceu'));
  assert.deepEqual(nomes, ['Faísca', 'Faísca', 'Cometa', 'Cometa', 'Estrela', 'Estrela',
    'Constelação', 'Constelação', 'Galáxia', 'Galáxia']);
  assert.equal(nomeDoNivel(15, 'ceu'), 'Galáxia');
  assert.equal(nomeDoNivel(0, 'ceu'), 'Faísca');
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
