// textos-do-codigo.mjs: tira do código os textos que o aluno lê. Casos raros do leitor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { textosDoCodigo } from './textos-do-codigo.mjs';

const textos = (codigo) => textosDoCodigo(codigo).map((t) => t.texto);

test('contrabarra dentro do texto: o caractere seguinte entra e \\n vira espaço', () => {
  assert.deepEqual(textos("const a = 'Copo d\\'água cheio\\nde novo';"), ["Copo d'água cheio de novo"]);
});

test('expressão regular sem fim na linha não engole o resto do arquivo', () => {
  assert.deepEqual(textos("const r = /abc\nconst a = 'Texto depois da conta';"), ['Texto depois da conta']);
});
