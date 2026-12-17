// Testes do motor de lacunas (lacunas.mjs): faixas de linhas e a lista com o texto de cada linha sem teste.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { numerosDe, montarLacunas } from './lacunas.mjs';

const arq = (arquivo, linhas, cobertas, faltam = '') => ({ arquivo, total: { linhas, cobertas, faltam, pct: Math.round((cobertas / linhas) * 100) } });
const fonte = 'linha 1\nlinha 2\nlinha 3\nlinha 4\nlinha 5';

test('faixas viram números de linha', () => {
  assert.deepEqual(numerosDe('3-5 9'), [3, 4, 5, 9]);
  assert.deepEqual(numerosDe(''), []);
});

test('mostra o texto das linhas sem teste, maior buraco primeiro; arquivo zerado só com o tamanho', () => {
  const texto = montarLacunas([arq('x/a.js', 5, 4, '2'), arq('x/b.js', 5, 2, '1 4-5'), arq('x/c.js', 3, 0, '1-3'), arq('x/d.js', 2, 2)],
    { raiz: '/r', data: 'hoje', lerFonte: () => fonte });
  assert.match(texto, /7 linha\(s\) em 3 arquivo\(s\)/);
  assert.ok(texto.indexOf('x/b.js') < texto.indexOf('x/c.js') && texto.indexOf('x/c.js') < texto.indexOf('x/a.js'));
  assert.match(texto, /x\/c\.js: arquivo inteiro sem teste \(3 linhas\)/);
  assert.match(texto, /   4 \| linha 4/);
  assert.doesNotMatch(texto, /x\/d\.js/);
});

test('filtro e lista vazia', () => {
  const texto = montarLacunas([arq('x/a.js', 5, 4, '2')], { raiz: '/r', filtro: 'nada', lerFonte: () => fonte });
  assert.match(texto, /Nenhuma lacuna/);
});

test('pela linha de comando: lê a última medição ou avisa que falta medir', () => {
  const aqui = join(fileURLToPath(import.meta.url), '..');
  const r = spawnSync(process.execPath, [join(aqui, 'lacunas.mjs'), 'js/ui/perfil'], { encoding: 'utf8' });
  assert.ok(r.status === 0 ? /Lacunas da cobertura/.test(r.stdout) : /Sem medição/.test(r.stdout));
});
