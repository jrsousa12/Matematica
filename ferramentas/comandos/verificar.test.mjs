// O verificar.mjs (Testes T8) roda numa cópia do repositório com testes unitários mínimos no lugar dos verdadeiros
// (os verdadeiros já rodam fora daqui; e assim o verificar da caixa não chama este teste de novo, em círculo).
// Cenário bom: tudo passa. Cenário ruim: um defeito plantado em cada conferência, e cada um precisa aparecer.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync, utimesSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { novaCaixa } from './caixa.mjs';

const AREAS = ['app-matematica-9ano', 'painel-professor-9ano', 'ferramentas'];
const TESTE_OK = "import test from 'node:test';\ntest('ok', () => {});\n";
const testesDe = (pasta) => readdirSync(pasta, { recursive: true }).map((r) => join(pasta, r))
  .filter((f) => /\.test\.mjs$/.test(f) && !f.includes('/saida/') && statSync(f).isFile());

let cx;
before(() => {
  cx = novaCaixa();
  for (const area of AREAS) {
    for (const f of testesDe(join(cx.pasta, area))) cx.apagar(relative(cx.pasta, f));
    cx.escrever(`${area}/tests/minimo.test.mjs`, TESTE_OK);
  }
  // A base da caixa passa a conhecer todo arquivo de código que existe hoje (só um arquivo criado depois é "novo").
  const base = cx.lerJson('ferramentas/cobertura/base.json');
  const codigo = AREAS.flatMap((area) => readdirSync(join(cx.pasta, area), { recursive: true }).map((r) => `${area}/${r}`))
    .filter((f) => /\.m?js$/.test(f) && !/\.test\.mjs$|\/(saida|vendor|data|tests)\//.test(f));
  for (const f of codigo) base.arquivos[f] ??= { u: 0, t: 0 };
  cx.escrever('ferramentas/cobertura/base.json', base);
});
after(() => cx.fechar());

test('repositório em ordem: Tudo certo', () => {
  const r = cx.rodar(['ferramentas/verificar.mjs']);
  assert.equal(r.status, 0, r.saida.split('\n').filter((l) => /^FALHA/.test(l)).join('\n'));
  assert.match(r.saida, /Tudo certo\./);
  for (const parte of ['tamanho:', 'sw.js: os', 'testes unitários (app-matematica-9ano)', 'cobertura: nenhum arquivo novo sem teste',
    'motor de cálculo:', 'motor de cálculo 2027:', 'motor de teoria:', 'motor de teoria 2027:', 'avaliação diagnóstica:',
    'versões:', 'estrutura:', 'figuras:']) assert.match(r.saida, new RegExp(`^OK +${parte.replace(/[().]/g, '\\$&')}`, 'm'), parte);
});

test('sem a base da cobertura: avisa como gravar', () => {
  const base = cx.ler('ferramentas/cobertura/base.json');
  cx.apagar('ferramentas/cobertura/base.json');
  const r = cx.rodar(['ferramentas/verificar.mjs']);
  cx.escrever('ferramentas/cobertura/base.json', base);
  assert.match(r.saida, /^AVISO +cobertura: sem base/m);
});

test('arquivo perto do limite: só avisa, sem falhar', () => {
  cx.escrever('ferramentas/quase-grande.mjs', 'export const a = 1;\n'.repeat(280));
  const r = cx.rodar(['ferramentas/verificar.mjs']);
  cx.apagar('ferramentas/quase-grande.mjs');
  assert.match(r.saida, /^AVISO +ferramentas\/quase-grande\.mjs: 280 linhas \(perto do limite\)/m);
  assert.doesNotMatch(r.saida, /^FALHA +ferramentas\/quase-grande/m);
});
test('cada defeito plantado aparece, e o verificar sai com erro', () => {
  // tamanho e sw.js: arquivo de 301 linhas, fora da lista ARQUIVOS; um nome na lista que não existe; painel sem a lista
  cx.escrever('app-matematica-9ano/js/util/grande.js', 'export const a = 1;\n'.repeat(301));
  cx.trocar('app-matematica-9ano/sw.js', 'const ARQUIVOS = [', "const ARQUIVOS = [\n  'js/nao-existe.js',");
  cx.trocar('painel-professor-9ano/sw.js', 'const ARQUIVOS = [', 'const LISTA = [');
  cx.escrever('painel-professor-9ano/tests/quebrado.test.mjs', "import test from 'node:test';\ntest('quebra', () => { throw new Error('x'); });\n");
  // medição de ponta a ponta mais velha que um código do app
  mkdirSync(join(cx.pasta, 'ferramentas/saida/cobertura/e2e'), { recursive: true });
  utimesSync(join(cx.pasta, 'ferramentas/saida/cobertura/e2e'), new Date(2000, 0, 1), new Date(2000, 0, 1));
  // conferidores trocados por versões falsas que acusam defeito
  const falso = (linha) => `console.log(${JSON.stringify(linha)}); process.exit(1);\n`;
  for (const nome of ['conferir-calculo', 'conferir-teoria', 'conferir-teoria-2027', 'conferir-diagnostica', 'conferir-versoes',
    'conferir-estrutura', 'conferir-estrutura-2027', 'conferir-figuras']) cx.escrever(`ferramentas/${nome}.mjs`, falso(`FALHA  defeito em ${nome}`));
  const r = cx.rodar(['ferramentas/verificar.mjs']);
  assert.equal(r.status, 1);
  const esperado = [
    /^FALHA +app-matematica-9ano\/js\/util\/grande\.js: 301 linhas/m, /^FALHA +sw\.js: js\/util\/grande\.js existe mas não está/m,
    /^FALHA +sw\.js: js\/nao-existe\.js está em ARQUIVOS/m, /^FALHA +sw\.js: lista ARQUIVOS não encontrada/m,
    /^FALHA +testes unitários \(painel-professor-9ano\): 1 falhando/m, /^FALHA +cobertura: arquivo novo sem teste: .*grande\.js/m,
    /^AVISO +cobertura: \d+ arquivo\(s\) do app\/painel mudaram/m,
    /^AVISO +motor de cálculo: +defeito em conferir-calculo/m, /^AVISO +motor de cálculo 2027: +defeito/m,
    /^AVISO +motor de teoria: +defeito/m, /^AVISO +motor de teoria 2027: +defeito/m, /^AVISO +avaliação diagnóstica: +defeito/m,
    /^FALHA +versões: +defeito/m, /^FALHA +estrutura: +defeito/m, /^FALHA +estrutura 2027: +defeito/m, /^FALHA +figuras: +defeito/m,
    /\d+ falha\(s\)\./,
  ];
  const resumo = r.saida.split('\n').filter((l) => !/tinha teste/.test(l)).join('\n');
  for (const e of esperado) assert.match(r.saida, e, `faltou ${e}\n${resumo}`);
});
