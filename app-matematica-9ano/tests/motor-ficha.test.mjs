import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textoPlano, dadosFicha, quebrarLinhas, nomeArquivoFicha } from '../js/motor/ficha.js';

test('textoPlano tira o HTML do conteúdo', () => {
  assert.equal(textoPlano('<span class="frac"><span>3</span><span>4</span></span> de x<sup>2</sup>'), '3/4 de x²');
  assert.equal(textoPlano('7 + 5 = [[12]]'), '7 + 5 = 12');
  assert.equal(textoPlano('<strong>a</strong>   b'), 'a b');
});

test('dadosFicha usa a ficha do formato novo', () => {
  const d = dadosFicha({ titulo: 'T', ficha: { topicos: ['a', 'b', 'c'], exemplo: { enunciado: 'e', resposta: 'r' }, cuidado: 'c' } });
  assert.deepEqual(d, { titulo: 'T', topicos: ['a', 'b', 'c'], exemplos: [{ enunciado: 'e', resposta: 'r' }], cuidado: 'c' });
});

test('dadosFicha monta a ficha da lição provisória pelos textos', () => {
  const d = dadosFicha({ titulo: 'T', telas: [{ tipo: 'texto', texto: 'x' }, { tipo: 'exemplo', enunciado: 'e', passos: ['p', 'Resposta: 5'] }] });
  assert.deepEqual(d.topicos, ['x']);
  assert.deepEqual(d.exemplos, [{ enunciado: 'e', resposta: '5' }]);
  assert.equal(d.cuidado, '');
});

test('quebrarLinhas respeita a largura', () => {
  const medir = (t) => t.length;
  assert.deepEqual(quebrarLinhas('aa bb cc dd', 5, medir), ['aa bb', 'cc dd']);
  assert.deepEqual(quebrarLinhas('palavragrande x', 5, medir), ['palavragrande', 'x']);
});

test('nomeArquivoFicha', () => assert.equal(nomeArquivoFicha('9N1.5'), 'ficha-9N1.5.png'));
