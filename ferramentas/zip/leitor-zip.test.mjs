// Leitor de zip: lê o que o nosso escritor faz, lê deflate real (zip do sistema) e recusa caminhos perigosos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listarZip, lerItem, caminhoSeguro, extrairTudo } from './leitor-zip.mjs';
import { zipSemCompressao } from '../kahoot/kahoot.mjs';

test('lê um zip sem compressão (o do exportar-kahoot)', () => {
  const z = zipSemCompressao([['a/b.txt', 'olá'], ['c.json', '{"x":1}']]);
  const itens = listarZip(z);
  assert.deepEqual(itens.map((i) => i.nome), ['a/b.txt', 'c.json']);
  assert.equal(lerItem(z, itens[0]).toString(), 'olá');
});

test('lê deflate real e extrai para a pasta', () => {
  const base = mkdtempSync(join(tmpdir(), 'zip-'));
  mkdirSync(join(base, 'in/sub'), { recursive: true });
  writeFileSync(join(base, 'in/sub/texto.txt'), 'abc '.repeat(500));
  writeFileSync(join(base, 'in/dados.json'), '{"ok":true}');
  try { execFileSync('python3', ['-c', 'import shutil,sys;shutil.make_archive(sys.argv[1],"zip",sys.argv[2])', join(base, 'saida'), join(base, 'in')]); } catch { return; }
  const buf = readFileSync(join(base, 'saida.zip'));
  assert.ok(listarZip(buf).some((i) => i.metodo === 8));
  const r = extrairTudo(buf, join(base, 'fora'));
  assert.equal(r.gravados.length, 2);
  assert.equal(readFileSync(join(base, 'fora/sub/texto.txt'), 'utf8'), 'abc '.repeat(500));
  assert.equal(extrairTudo(buf, join(base, 'fora2'), { filtro: (i) => i.nome.endsWith('.json') }).gravados.length, 1);
});

test('recusa caminho que foge da pasta (zip slip) e absoluto', () => {
  assert.equal(caminhoSeguro('/tmp/x', '../fora.txt'), null);
  assert.equal(caminhoSeguro('/tmp/x', 'a/../../fora.txt'), null);
  assert.equal(caminhoSeguro('/tmp/x', '/etc/passwd'), null);
  assert.equal(caminhoSeguro('/tmp/x', 'C:\\win.txt'), null);
  assert.ok(caminhoSeguro('/tmp/x', 'a/b.txt').endsWith('/tmp/x/a/b.txt'));
  const base = mkdtempSync(join(tmpdir(), 'zip-'));
  const r = extrairTudo(zipSemCompressao([['../mau.txt', 'x'], ['bom.txt', 'y']]), join(base, 'd'));
  assert.deepEqual([r.gravados, r.pulados.map((p) => p.nome)], [['bom.txt'], ['../mau.txt']]);
  assert.equal(existsSync(join(base, 'mau.txt')), false);
});

test('detecta corrupção e arquivo que não é zip', () => {
  const z = Buffer.from(zipSemCompressao([['a.txt', 'conteudo']]));
  z[40] ^= 0xff; // estraga um byte do conteúdo
  assert.throws(() => lerItem(z, listarZip(z)[0]), /corrompido/);
  assert.throws(() => listarZip(Buffer.from('isto não é um zip de verdade')), /Não é um arquivo .zip/);
});

test('método de compressão desconhecido é recusado com o nome do arquivo', () => {
  const buf = zipSemCompressao([['a.txt', 'oi']]);
  const [item] = listarZip(buf);
  assert.throws(() => lerItem(buf, { ...item, metodo: 12 }), /Método de compressão 12 de "a\.txt" não suportado/);
});
