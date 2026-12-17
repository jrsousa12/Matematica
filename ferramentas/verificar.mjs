// Motor: verificação rápida do repositório. Imprime só OK / AVISO / FALHA.
// Uso (na raiz do repositório): node ferramentas/verificar.mjs
// Confere: (1) tamanho dos arquivos .js/.css (regra dos 300), (2) lista ARQUIVOS do sw.js,
// (3) testes unitários (node --test) do app do aluno e do painel, (3b) portão de cobertura dos testes,
// (4-8) conferidores de conteúdo (4b, 5b e 8b: formato 2027) e (9) motor de figuras.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { AREAS, SAIDA, destinoUnit, lerMedicoes, medirArquivos, fontes } from './cobertura/medicao.mjs';
import { conferirPortao } from './cobertura/portao.mjs';
import { rmSync } from 'node:fs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP = join(RAIZ, 'app-matematica-9ano');
const LIMITE_IDEAL = 250;
const LIMITE = 300;
// Arquivos acima do limite com decisão pendente do dono (viram AVISO, não FALHA).
const EXCECOES = {};
const IGNORAR = new Set(['vendor', 'node_modules', '.git', 'saida', 'data']);

let falhas = 0;
const ok = (m) => console.log(`OK     ${m}`);
const aviso = (m) => console.log(`AVISO  ${m}`);
const falha = (m) => { falhas += 1; console.log(`FALHA  ${m}`); };

function listar(dir) {
  return readdirSync(dir).flatMap((nome) => {
    if (IGNORAR.has(nome)) return [];
    const caminho = join(dir, nome);
    return statSync(caminho).isDirectory() ? listar(caminho) : [caminho];
  });
}

// (1) Tamanho dos arquivos
function verificarTamanho() {
  const arquivos = listar(RAIZ).filter((f) => /\.(m?js|css)$/.test(f));
  let grandes = 0;
  arquivos.forEach((f) => {
    const rel = relative(RAIZ, f);
    const linhas = readFileSync(f, 'utf8').split('\n').length - 1;
    if (linhas > LIMITE) {
      grandes += 1;
      if (EXCECOES[rel]) aviso(`${rel}: ${linhas} linhas (${EXCECOES[rel]})`);
      else falha(`${rel}: ${linhas} linhas (limite ${LIMITE})`);
    } else if (linhas > LIMITE_IDEAL) {
      aviso(`${rel}: ${linhas} linhas (perto do limite)`);
    }
  });
  if (!grandes) ok(`tamanho: ${arquivos.length} arquivos .js/.css dentro do limite de ${LIMITE} linhas`);
}

// (2) Lista ARQUIVOS do sw.js
function verificarSw(pasta = APP, nome = 'app') {
  const sw = readFileSync(join(pasta, 'sw.js'), 'utf8');
  const bloco = sw.match(/const ARQUIVOS = \[([\s\S]*?)\];/);
  if (!bloco) return falha('sw.js: lista ARQUIVOS não encontrada');
  const listados = [...bloco[1].matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((a) => a !== './');
  const reais = ['index.html', 'manifest.webmanifest', 'icons', 'documentos', 'vendor', 'fontes', 'css', 'js']
    .flatMap((n) => {
      const c = join(pasta, n);
      if (!existsSync(c)) return [];
      if (!statSync(c).isDirectory()) return [c];
      return readdirSync(c, { recursive: true }).map((r) => join(c, r)).filter((r) => statSync(r).isFile());
    })
    .map((f) => relative(pasta, f).split('\\').join('/'));
  const faltam = reais.filter((f) => !listados.includes(f));
  const sobram = listados.filter((f) => !reais.includes(f));
  faltam.forEach((f) => falha(`sw.js: ${f} existe mas não está em ARQUIVOS (não funcionará offline)`));
  sobram.forEach((f) => falha(`sw.js: ${f} está em ARQUIVOS mas o arquivo não existe (a instalação falha)`));
  if (!faltam.length && !sobram.length) ok(`sw.js: os ${listados.length} arquivos do ${nome} estão na lista ARQUIVOS`);
}

// (3) Testes unitários (app do aluno e painel do professor)
function verificarTestes() {
  for (const [area, pasta] of AREAS) {
    rmSync(destinoUnit(area), { recursive: true, force: true });
    const env = { ...process.env, NODE_V8_COVERAGE: destinoUnit(area) };
    const r = spawnSync(process.execPath, ['--test'], { cwd: join(RAIZ, pasta), encoding: 'utf8', env });
    const saida = `${r.stdout}${r.stderr}`;
    const passou = saida.match(/^# pass (\d+)/m);
    const falhou = saida.match(/^# fail (\d+)/m);
    if (r.status === 0) ok(`testes unitários (${pasta}): ${passou ? passou[1] : '?'} passando`);
    else falha(`testes unitários (${pasta}): ${falhou ? falhou[1] : '?'} falhando (rode "cd ${pasta} && node --test")`);
  }
}

// (3b) Portão de cobertura: arquivo novo sem teste = FALHA; queda de cobertura = AVISO (ferramentas/cobertura/portao.mjs).
function verificarCobertura() {
  const arqBase = join(RAIZ, 'ferramentas', 'cobertura', 'base.json');
  if (!existsSync(arqBase)) return aviso('cobertura: sem base (rode "node ferramentas/cobertura/medir.mjs --e2e --gravar-base")');
  const base = JSON.parse(readFileSync(arqBase, 'utf8'));
  const pastaE2e = join(SAIDA, 'e2e');
  const temE2e = existsSync(pastaE2e);
  const achados = conferirPortao(medirArquivos(lerMedicoes()), base, { temE2e });
  for (const a of achados) (a.nivel === 'FALHA' ? falha : aviso)(`cobertura: ${a.msg}`);
  if (temE2e) {
    const medido = statSync(pastaE2e).mtimeMs;
    const mexidos = fontes().filter((f) => !f.includes('/ferramentas/') && statSync(f).mtimeMs > medido);
    if (mexidos.length) aviso(`cobertura: ${mexidos.length} arquivo(s) do app/painel mudaram depois da última medição de ponta a ponta (rode "node ferramentas/cobertura/medir.mjs --e2e")`);
  }
  if (!achados.some((a) => a.nivel === 'FALHA')) ok(`cobertura: nenhum arquivo novo sem teste${temE2e ? '' : ' (telas: só com medição de ponta a ponta)'}`);
}

// (4) Motor de calculo: confere o gabarito das 150 questoes. Divergencia vira AVISO (decisao do professor).
function verificarCalculo() {
  const r = spawnSync(process.execPath, ['ferramentas/conferir-calculo.mjs'], { cwd: RAIZ, encoding: 'utf8' });
  const linhas = `${r.stdout}${r.stderr}`.split('\n').filter((l) => l.startsWith('FALHA ') && !/conferidas pelo/.test(l));
  if (r.status === 0) ok('motor de cálculo: gabarito das 150 questões confere com as contas');
  else linhas.forEach((l) => aviso(`motor de cálculo: ${l.slice(6)}`));
}

// (4b) Motor de calculo no formato 2027 (conteudo-2027/). Divergencia vira AVISO, como no antigo.
function verificarCalculo2027() {
  const r = spawnSync(process.execPath, ['ferramentas/conferir-calculo.mjs', '--2027'], { cwd: RAIZ, encoding: 'utf8' });
  const resumo = `${r.stdout}`.match(/^OK\s+(\d+ conferidas.*)$/m);
  const linhas = `${r.stdout}${r.stderr}`.split('\n').filter((l) => l.startsWith('FALHA ') && !/conferidas pelo/.test(l));
  if (r.status === 0) ok(`motor de cálculo 2027: gabarito confere com as contas${resumo ? ` (${resumo[1].replace(/ \(de (\d+) no formato 2027\)/, ', de $1')})` : ''}`);
  else linhas.forEach((l) => aviso(`motor de cálculo 2027: ${l.slice(6)}`));
}

// (6) Avaliacao diagnostica (Pre e Pos): gabarito conferido com contas. Divergencia vira AVISO.
function verificarDiagnostica() {
  const r = spawnSync(process.execPath, ['ferramentas/conferir-diagnostica.mjs'], { cwd: RAIZ, encoding: 'utf8' });
  const linhas = `${r.stdout}${r.stderr}`.split('\n').filter((l) => /^(FALHA|AVISO) /.test(l) && !/avaliação diagnóstica:/.test(l));
  if (r.status === 0 && !linhas.length) ok('avaliação diagnóstica: gabarito das versões A e B confere com as contas');
  else linhas.forEach((l) => aviso(`avaliação diagnóstica: ${l.slice(6)}`));
}

// (5) Motor de teoria: padrao da especificacao (licoes e questoes). Desvio vira AVISO (decisao do professor).
function verificarTeoria() {
  const r = spawnSync(process.execPath, ['ferramentas/conferir-teoria.mjs'], { cwd: RAIZ, encoding: 'utf8' });
  const linhas = `${r.stdout}${r.stderr}`.split('\n').filter((l) => /^FALHA /.test(l) && !/padrão da especificação/.test(l));
  if (r.status === 0) ok('motor de teoria: lições e questões seguem o padrão da especificação');
  else linhas.forEach((l) => aviso(`motor de teoria: ${l.slice(6)}`));
}

// (5b) Motor de teoria no formato 2027. Fora do padrão vira AVISO (decisão do professor), como no antigo.
function verificarTeoria2027() {
  const r = spawnSync(process.execPath, ['ferramentas/conferir-teoria-2027.mjs'], { cwd: RAIZ, encoding: 'utf8' });
  const linhas = `${r.stdout}${r.stderr}`.split('\n').filter((l) => /^(FALHA|AVISO) /.test(l));
  if (r.status === 0 && !linhas.length) ok('motor de teoria 2027: questões e lições seguem o padrão da especificação');
  else linhas.forEach((l) => aviso(`motor de teoria 2027: ${l.slice(6)}`));
}

// (7) Versões e ficha de revisão em dia. Falha = esqueceu de subir VERSAO ou de regerar a ficha.
function verificarVersoes() {
  const r = spawnSync(process.execPath, ['ferramentas/conferir-versoes.mjs'], { cwd: RAIZ, encoding: 'utf8' });
  const linhas = `${r.stdout}${r.stderr}`.split('\n').filter((l) => /^FALHA /.test(l));
  if (r.status === 0) ok('versões: content_version, sw.js e ficha de revisão em dia');
  else linhas.forEach((l) => falha(`versões: ${l.slice(7)}`));
}

// (8) Estrutura das questões. Defeito = FALHA; desequilíbrio (letras, dificuldade) = AVISO.
function verificarEstrutura() {
  const r = spawnSync(process.execPath, ['ferramentas/conferir-estrutura.mjs'], { cwd: RAIZ, encoding: 'utf8' });
  const linhas = `${r.stdout}${r.stderr}`.split('\n').filter((l) => /^(FALHA|AVISO) /.test(l));
  if (r.status === 0 && !linhas.length) ok('estrutura: 150 questões com 4 alternativas, motivos e tags em ordem');
  else linhas.forEach((l) => (l.startsWith('FALHA') ? falha : aviso)(`estrutura: ${l.slice(6)}`));
}

// (8b) Estrutura do conteúdo 2027 (conteudo-2027/, formato novo). Defeito = FALHA; desequilíbrio = AVISO.
function verificarEstrutura2027() {
  const r = spawnSync(process.execPath, ['ferramentas/conferir-estrutura-2027.mjs'], { cwd: RAIZ, encoding: 'utf8' });
  const linhas = `${r.stdout}${r.stderr}`.split('\n').filter((l) => /^(FALHA|AVISO) /.test(l));
  const resumo = `${r.stdout}`.match(/^OK\s+(estrutura 2027: .*)$/m);
  if (r.status === 0 && !linhas.length) ok(resumo ? resumo[1] : 'estrutura 2027 em ordem');
  else linhas.forEach((l) => (l.startsWith('FALHA') ? falha : aviso)(`estrutura 2027: ${l.slice(6)}`));
}

// (9) Motor de figuras: moldes, desenhos, figuras do conteúdo e catálogo. Defeito = FALHA; texto sobreposto = AVISO.
function verificarFiguras() {
  const r = spawnSync(process.execPath, ['ferramentas/conferir-figuras.mjs'], { cwd: RAIZ, encoding: 'utf8' });
  const linhas = `${r.stdout}${r.stderr}`.split('\n').filter((l) => /^(FALHA|AVISO) /.test(l));
  if (r.status === 0 && !linhas.length) ok('figuras: moldes desenham sem erro, conteúdo válido e catálogo em dia');
  else linhas.forEach((l) => (l.startsWith('FALHA') ? falha : aviso)(`figuras: ${l.slice(6).trim()}`));
}

verificarTamanho();
verificarSw();
verificarSw(join(RAIZ, 'painel-professor-9ano'), 'painel');
verificarTestes();
verificarCobertura();
verificarCalculo();
verificarCalculo2027();
verificarTeoria();
verificarTeoria2027();
verificarDiagnostica();
verificarVersoes();
verificarEstrutura();
verificarEstrutura2027();
verificarFiguras();
console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
