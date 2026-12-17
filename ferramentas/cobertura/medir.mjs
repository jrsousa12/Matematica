// Mede até onde os testes automatizados chegam no código (cobertura de linhas).
// Uso (na raiz do repositório):
//   node ferramentas/cobertura/medir.mjs          testes unitários do app, do painel e das ferramentas
//                                                 + a última medição dos testes de ponta a ponta, se houver
//   node ferramentas/cobertura/medir.mjs --e2e    também roda todos os testes de ponta a ponta (~15 min)
//   node ferramentas/cobertura/medir.mjs --so-relatorio   só refaz o relatório com as medições guardadas
// Saída: ferramentas/saida/cobertura/relatorio.md e relatorio.json (fora do git).
import { spawn, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, rmSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { linhasDeCodigo, linhasExecutadas, resumo } from './linhas.mjs';
import { montarRelatorio } from './relatorio.mjs';

const RAIZ = join(fileURLToPath(import.meta.url), '..', '..', '..');
const SAIDA = join(RAIZ, 'ferramentas', 'saida', 'cobertura');
const APP = 'app-matematica-9ano';
const PAINEL = 'painel-professor-9ano';
const args = process.argv.slice(2);

function listar(pasta, filtro, fora = []) {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (fora.some((f) => caminho.includes(f))) return [];
    return statSync(caminho).isDirectory() ? listar(caminho, filtro, fora) : (filtro(nome) ? [caminho] : []);
  });
}

// Código que conta: o do app, o do painel (menos as cópias do app) e as ferramentas (menos os testes).
const fontes = [
  ...listar(join(RAIZ, APP, 'js'), (n) => n.endsWith('.js')),
  ...listar(join(RAIZ, PAINEL, 'js'), (n) => n.endsWith('.js'), ['/js/compartilhado', '/js/data']),
  ...listar(join(RAIZ, 'ferramentas'), (n) => n.endsWith('.mjs') && !n.endsWith('.test.mjs'), ['/saida']),
];

function rodarUnitarios() {
  for (const [area, pasta] of [['app', APP], ['painel', PAINEL], ['ferramentas', 'ferramentas']]) {
    const destino = join(SAIDA, 'unit', area);
    rmSync(destino, { recursive: true, force: true });
    const r = spawnSync('node', ['--test'], { cwd: join(RAIZ, pasta), env: { ...process.env, NODE_V8_COVERAGE: destino }, encoding: 'utf8' });
    const conta = (rot) => (r.stdout.match(new RegExp(`^# ${rot} (\\d+)`, 'm')) || [])[1] ?? '?';
    console.log(`unitários ${area}: ${conta('pass')} passaram, ${conta('fail')} falharam`);
  }
}

async function rodarPontaAPonta() {
  const destino = join(SAIDA, 'e2e');
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  const servidor = spawn('python3', ['-m', 'http.server', '8080'], { cwd: join(RAIZ, APP), stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1500));
  const lista = [APP, PAINEL].flatMap((p) => listar(join(RAIZ, p, 'tests'), (n) => /^e2e-.*\.mjs$/.test(n)));
  const falhas = [];
  for (const arquivo of lista) {
    const pasta = join(arquivo, '..', '..');
    const r = spawnSync('node', [arquivo], { cwd: pasta, env: { ...process.env, COBERTURA_E2E: destino }, encoding: 'utf8', timeout: 400000 });
    const ok = r.status === 0;
    if (!ok) falhas.push(relative(RAIZ, arquivo));
    console.log(`${ok ? 'passou' : 'FALHOU'}  ${relative(RAIZ, arquivo)}`);
  }
  servidor.kill();
  writeFileSync(join(destino, 'falhas.txt'), falhas.join('\n'));
}

function arquivoDaUrl(url) {
  const u = new URL(url);
  const caminho = decodeURIComponent(u.pathname);
  for (const pasta of [APP, PAINEL]) {
    const i = caminho.indexOf(`/${pasta}/`);
    if (i >= 0) return join(RAIZ, pasta, caminho.slice(i + pasta.length + 2));
  }
  const rel = caminho.replace(/^\/+/, '');
  const primeiro = u.port === '8081' ? PAINEL : APP;
  const outro = primeiro === APP ? PAINEL : APP;
  return existsSync(join(RAIZ, primeiro, rel)) ? join(RAIZ, primeiro, rel) : join(RAIZ, outro, rel);
}

// Lê as medições guardadas: { caminho -> [lista de funções do V8] } para unitários e ponta a ponta.
function lerMedicoes() {
  const unit = new Map();
  const e2e = new Map();
  const juntar = (mapa, caminho, funcoes) => { if (!mapa.has(caminho)) mapa.set(caminho, []); mapa.get(caminho).push(funcoes); };
  for (const arq of listar(join(SAIDA, 'unit'), (n) => n.endsWith('.json'))) {
    for (const s of JSON.parse(readFileSync(arq, 'utf8')).result || []) {
      if (s.url.startsWith('file:')) juntar(unit, fileURLToPath(s.url), s.functions);
    }
  }
  for (const arq of listar(join(SAIDA, 'e2e'), (n) => n.endsWith('.json'))) {
    for (const s of JSON.parse(readFileSync(arq, 'utf8'))) juntar(e2e, arquivoDaUrl(s.url.split('?')[0]), s.functions);
  }
  return { unit, e2e };
}

function medirArquivos({ unit, e2e }) {
  return fontes.map((caminho) => {
    const fonte = readFileSync(caminho, 'utf8');
    const codigo = linhasDeCodigo(fonte);
    const uniao = (lista = []) => lista.reduce((acc, f) => { for (const n of linhasExecutadas(fonte, f)) acc.add(n); return acc; }, new Set());
    const u = uniao(unit.get(caminho));
    const e = uniao(e2e.get(caminho));
    return { arquivo: relative(RAIZ, caminho), total: resumo(codigo, new Set([...u, ...e])), unit: resumo(codigo, u), e2e: resumo(codigo, e) };
  });
}

if (!args.includes('--so-relatorio')) {
  rodarUnitarios();
  if (args.includes('--e2e')) await rodarPontaAPonta();
}
const temE2e = existsSync(join(SAIDA, 'e2e'));
const arquivos = medirArquivos(lerMedicoes());
const falhasE2e = temE2e && existsSync(join(SAIDA, 'e2e', 'falhas.txt')) ? readFileSync(join(SAIDA, 'e2e', 'falhas.txt'), 'utf8').split('\n').filter(Boolean) : [];
const { texto, tela } = montarRelatorio(arquivos, { temE2e, falhasE2e, data: new Date().toLocaleString('pt-BR') });
mkdirSync(SAIDA, { recursive: true });
writeFileSync(join(SAIDA, 'relatorio.md'), texto);
writeFileSync(join(SAIDA, 'relatorio.json'), JSON.stringify(arquivos, null, 1));
console.log(tela);
