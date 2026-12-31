// Os motores da cobertura (medir.mjs, antes-do-main.mjs, medicao.mjs, relatorio.mjs) rodando de verdade num repositório
// em miniatura (Testes T8): um código coberto por teste unitário, um pela metade, telas "medidas" por um teste de ponta
// a ponta falso que pode passar, falhar ou ser instável, e um verificar.mjs falso que pode acusar FALHA.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { RAIZ } from './caixa.mjs';

let mini;
const escrever = (rel, texto) => { mkdirSync(dirname(join(mini, rel)), { recursive: true }); writeFileSync(join(mini, rel), texto); };
const rodar = (args, env = {}) => {
  const { NODE_TEST_CONTEXT, ...herdado } = process.env;
  const r = spawnSync(process.execPath, args, { cwd: mini, encoding: 'utf8', timeout: 120000, env: { ...herdado, ...env } });
  return { status: r.status, saida: `${r.stdout || ''}${r.stderr || ''}` };
};
const E2E_FALSO = `import { writeFileSync, existsSync, readFileSync } from 'node:fs';
const modo = process.env.MINI_E2E || '';
if (modo === 'falha') process.exit(1);
const marca = new URL('../instavel.txt', import.meta.url);
if (modo === 'instavel' && !existsSync(marca)) { writeFileSync(marca, '1'); process.exit(1); }
const pasta = process.env.COBERTURA_E2E;
const tudo = (rel) => [{ ranges: [{ startOffset: 0, endOffset: readFileSync(new URL(rel, import.meta.url), 'utf8').length, count: 1 }] }];
if (pasta) writeFileSync(pasta + '/' + process.env.COBERTURA_NOME + '--1.json', JSON.stringify([
  { url: 'http://localhost:8080/app-matematica-9ano/js/tela.js?v=1', functions: tudo('../js/tela.js') },
  { url: 'http://localhost:8081/js/p.js', functions: tudo('../../painel-professor-9ano/js/p.js') },
  { url: 'http://localhost:8080/js/p2.js', functions: tudo('../../painel-professor-9ano/js/p2.js') },
]));
`;

before(() => {
  mini = mkdtempSync(join(tmpdir(), 'mat9-caixa-'));
  for (const f of readdirSync(join(RAIZ, 'ferramentas/cobertura')).filter((n) => n.endsWith('.mjs') && !n.endsWith('.test.mjs'))) {
    cpSync(join(RAIZ, 'ferramentas/cobertura', f), join(mini, 'ferramentas/cobertura', f));
  }
  escrever('ferramentas/verificar.mjs', "console.log(process.env.MINI_VERIFICAR ? 'FALHA  defeito plantado' : 'FALHA  cobertura: medição pela metade (não para a rodada)');\n");
  escrever('firebase/testes/regras.test.mjs', "import test from 'node:test';\ntest('regras', () => { if (process.env.MINI_REGRAS) throw new Error('x'); });\n");
  escrever('ferramentas/tests/ok.test.mjs', "import test from 'node:test';\ntest('ok', () => {});\n");
  escrever('app-matematica-9ano/js/soma.js', 'export const soma = (a, b) => a + b;\n');
  escrever('app-matematica-9ano/js/meio.js', 'export function a() { return 1; }\nexport function b() {\n  const x = 2;\n  const y = 3;\n  return x + y;\n}\n');
  escrever('app-matematica-9ano/js/tela.js', 'const titulo = "Mini";\nexport default titulo;\n');
  escrever('app-matematica-9ano/tests/soma.test.mjs', `import test from 'node:test';\nimport assert from 'node:assert/strict';
import { soma } from '../js/soma.js';\nimport { a } from '../js/meio.js';
test('soma', () => { assert.equal(soma(1, 2), process.env.MINI_UNIT ? 0 : 3); assert.equal(a(), 1); });\n`);
  escrever('app-matematica-9ano/tests/e2e-mini.mjs', E2E_FALSO);
  escrever('painel-professor-9ano/js/p.js', 'export const p = 1;\n');
  escrever('painel-professor-9ano/js/p2.js', 'export const p2 = 2;\n');
  // arquivos sem teste de propósito: com mais de 15 na lista, o antes-do-main resume o resto ("... e mais")
  for (let i = 1; i <= 8; i++) escrever(`app-matematica-9ano/js/sobra${i}.js`, `export const sobra${i} = ${i};\n`);
  escrever('painel-professor-9ano/tests/ok.test.mjs', "import test from 'node:test';\ntest('ok', () => {});\n");
});
after(() => rmSync(mini, { recursive: true, force: true }));

const SAIDA = () => join(mini, 'ferramentas/saida/cobertura');

test('medir.mjs: sem ponta a ponta não grava a base; com --e2e mede as telas, grava a base e as lacunas', () => {
  let r = rodar(['ferramentas/cobertura/medir.mjs', '--gravar-base']);
  assert.equal(r.status, 1);
  assert.match(r.saida, /Base NÃO gravada/);
  assert.match(readFileSync(join(SAIDA(), 'relatorio.md'), 'utf8'), /Sem medição dos testes de ponta a ponta/);
  r = rodar(['ferramentas/cobertura/medir.mjs', '--e2e', '--gravar-base']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /passou +app-matematica-9ano\/tests\/e2e-mini\.mjs/);
  assert.match(r.saida, /Base do portão gravada/);
  const rel = JSON.parse(readFileSync(join(SAIDA(), 'relatorio.json'), 'utf8'));
  const pct = (f) => rel.find((a) => a.arquivo.endsWith(f)).total.pct;
  assert.deepEqual([pct('js/soma.js'), pct('js/tela.js'), pct('js/p.js'), pct('js/p2.js')], [100, 100, 100, 100]);
  assert.ok(pct('js/meio.js') < 50);
  const texto = readFileSync(join(SAIDA(), 'relatorio.md'), 'utf8');
  assert.match(texto, /## Arquivos com menos de 50% \(1\)[\s\S]*meio\.js/);
  assert.match(readFileSync(join(SAIDA(), 'lacunas.md'), 'utf8'), /meio\.js: 4 linha\(s\), 33% executado/);
  assert.ok(existsSync(join(mini, 'ferramentas/cobertura/base.json')));
});

test('medir.mjs: só um teste escolhido, teste que falha no relatório e --so-relatorio', () => {
  let r = rodar(['ferramentas/cobertura/medir.mjs', '--e2e', 'e2e-mini.mjs'], { MINI_E2E: 'falha' });
  assert.match(r.saida, /FALHOU +app-matematica-9ano\/tests\/e2e-mini\.mjs/);
  assert.match(readFileSync(join(SAIDA(), 'relatorio.md'), 'utf8'), /Testes de ponta a ponta que falharam nesta medição:\*\* .*e2e-mini/);
  assert.match(readFileSync(join(SAIDA(), 'falhas-e2e.txt'), 'utf8'), /===== e2e-mini, /, 'a mensagem do teste que falhou fica guardada');
  r = rodar(['ferramentas/cobertura/medir.mjs', '--so-relatorio']);
  assert.equal(r.status, 0);
  assert.match(r.saida, /^Cobertura total: \d+%/m);
});

test('antes-do-main: para no verificar, nos unitários, nas regras do banco, no teste quebrado e no instável', () => {
  let r = rodar(['ferramentas/cobertura/antes-do-main.mjs'], { MINI_VERIFICAR: '1' });
  assert.equal(r.status, 1);
  assert.match(r.saida, /NÃO PODE ir para o main: falhou defeito plantado \(verificar\)/);
  r = rodar(['ferramentas/cobertura/antes-do-main.mjs'], { MINI_UNIT: '1' });
  assert.match(r.saida, /NÃO PODE ir para o main: falhou app-matematica-9ano \(unitarios\)/);
  r = rodar(['ferramentas/cobertura/antes-do-main.mjs'], { MINI_REGRAS: '1' });
  assert.match(r.saida, /NÃO PODE ir para o main: falhou firebase\/firestore\.rules \(regras do banco\)/);
  r = rodar(['ferramentas/cobertura/antes-do-main.mjs'], { MINI_E2E: 'falha' });
  assert.match(r.saida, /regras do banco: passaram/);
  assert.match(r.saida, /repetição 2: falhou/);
  assert.match(r.saida, /NÃO PODE ir para o main: falhou app-matematica-9ano\/tests\/e2e-mini\.mjs \(e2e\)/);
  rmSync(join(mini, 'app-matematica-9ano/instavel.txt'), { force: true });
  r = rodar(['ferramentas/cobertura/antes-do-main.mjs'], { MINI_E2E: 'instavel' });
  assert.match(r.saida, /repetição 1: passou/);
  assert.match(r.saida, /teste instável/);
});

test('antes-do-main: tudo passando mas abaixo de 100% não pode, e grava a lista do que falta', () => {
  const r = rodar(['ferramentas/cobertura/antes-do-main.mjs']);
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /^cobertura: \d+ de \d+ linhas executadas; \d+ sem teste em \d+ arquivo\(s\)/m);
  assert.match(r.saida, /\.\.\. e mais \d+ arquivo\(s\) \(ver lacunas\.md\)/);
  assert.match(r.saida, /NÃO PODE ir para o main: \d+ linha\(s\) de código em \d+ arquivo\(s\) sem teste/);
  assert.match(readFileSync(join(SAIDA(), 'lacunas.md'), 'utf8'), /meio\.js/);
});
