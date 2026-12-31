// Exportar para o Kahoot (F12.7).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { converterQuestoes, matrizKahoot, montarXlsx, crc32 } from './kahoot.mjs';

const mc = (id, extra = {}) => ({ id, tipo: 'multipla_escolha', enunciado: 'Quanto é 2 + 2?', alternativas: ['3', '4', '5', '6'], correta: 'B', ...extra });

test('converte escolha e V/F; pula numérica, figura, imagem e texto longo', () => {
  const r = converterQuestoes([mc('a'), mc('vf', { tipo: 'verdadeiro_falso', correta: false, alternativas: undefined }),
    { id: 'n', tipo: 'numerica', enunciado: 'x', resposta: '1' }, mc('f', { figura: {} }), mc('i', { imagem: {} }), mc('l', { enunciado: 'x'.repeat(96) }),
    mc('r', { alternativas: ['a', 'b', 'c', 'x'.repeat(61)] })]);
  assert.deepEqual(r.linhas.map((l) => [l.id, l.certa]), [['a', 2], ['vf', 2]]);
  assert.deepEqual(r.linhas[1].respostas, ['Verdadeiro', 'Falso']);
  assert.deepEqual(r.puladas.map((p) => p.id), ['n', 'f', 'i', 'l', 'r']);
});

test('questão de 5 alternativas é pulada, com aviso', () => {
  const r = converterQuestoes([mc('e', { alternativas: ['1', '2', '3', '4', '5'] })]);
  assert.deepEqual(r.linhas, []);
  assert.match(r.puladas[0].motivo, /5 alternativas/);
});

test('frações viram a/b no texto', () => {
  const r = converterQuestoes([mc('a', { alternativas: ['<span class="frac"><span>1</span><span>2</span></span>', '2', '3', '4'] })]);
  assert.equal(r.linhas[0].respostas[0], '1/2');
});

test('matriz: cabeçalho na linha 8 e perguntas da 9 em diante; tempo válido', () => {
  const m = matrizKahoot(converterQuestoes([mc('a')]).linhas, 20);
  assert.equal(m.length, 9);
  assert.match(m[7][1], /^Question/);
  assert.deepEqual(m[8], [1, 'Quanto é 2 + 2?', '3', '4', '5', '6', 20, 2]);
  assert.throws(() => matrizKahoot([], 45), RangeError);
});

test('xlsx é um zip válido (assinaturas, CRC e nomes das partes)', () => {
  const z = montarXlsx(matrizKahoot(converterQuestoes([mc('a')]).linhas));
  assert.equal(z.readUInt32LE(0), 0x04034b50);
  assert.equal(z.readUInt32LE(z.length - 22), 0x06054b50);
  assert.equal(z.readUInt16LE(z.length - 22 + 10), 5);
  assert.ok(z.includes('xl/worksheets/sheet1.xml') && z.includes('Quanto é 2 + 2?'));
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926);
});
