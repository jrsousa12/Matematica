// Estados com o astronauta e desenhos das figurinhas: a pose entra pronta ou troca o desenho pequeno quando chega.
import test from 'node:test';
import assert from 'node:assert/strict';
import { htmlEstado, htmlFalha, htmlJogoFechado, prepararEstados } from '../js/ui/estados.js';
import { enderecoFigurinha, svgFigurinha } from '../js/ui/album-svg.js';

test('pose ainda não lida: sai o desenho pequeno, trocado quando o arquivo chega; depois já sai pronta', async () => {
  const lugar = { outerHTML: '' };
  globalThis.document = { querySelectorAll: (s) => (s.includes('surpreso') ? [lugar] : []) };
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => ({ ok: false });
    assert.match(htmlEstado('erro'), /data-estado-pose="surpreso"[^]*estado__desenho/);
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(lugar.outerHTML, '', 'sem o arquivo, fica o desenho pequeno');
    globalThis.fetch = async () => ({ ok: true, text: async () => '<svg viewBox="0 0 1 1"></svg>' });
    htmlEstado('erro');
    await new Promise((r) => setTimeout(r, 10));
    assert.match(lugar.outerHTML, /estado__astro/);
    await prepararEstados();
    assert.match(htmlEstado('carregando'), /estado__astro/);
    assert.match(htmlEstado('novo'), /estado__desenho/, 'tipo sem pose continua com o desenho');
  } finally {
    globalThis.fetch = original;
    delete globalThis.document;
  }
});

test('falha ao abrir: com internet é defeito, sem internet explica o que fazer', () => {
  const antes = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  try {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { onLine: true } });
    assert.match(htmlFalha(), /Algo deu errado/);
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { onLine: false } });
    assert.match(htmlFalha(), /Sem internet agora/);
  } finally {
    if (antes) Object.defineProperty(globalThis, 'navigator', antes); else delete globalThis.navigator;
  }
  assert.match(htmlJogoFechado({ titulo: 'A < B' }), /A &lt; B[^]*Este jogo abre em breve[^]*#\/jogos/);
});

test('figurinha: o desenho da habilidade no acabamento pedido; sem acabamento, a sombra dele', () => {
  assert.equal(svgFigurinha('9N1.1', 'vitral').includes(enderecoFigurinha('9N1.1', 'vitral')), true);
  assert.notEqual(enderecoFigurinha('9N1.1', 'vitral'), enderecoFigurinha('9N1.1', 'metalico'));
  assert.notEqual(enderecoFigurinha('9N1.1', null), enderecoFigurinha('9N2.2', null), 'cada uma que falta tem a sua sombra');
});
