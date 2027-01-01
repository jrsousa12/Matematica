// Núcleo da medição de cobertura: quais arquivos contam, rodar os testes medindo e ler as medições.
// Usado por medir.mjs (linha de comando) e pelo verificar.mjs (portão).
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, readdirSync, readFileSync, writeFileSync, rmSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { linhasDeCodigo, linhasExecutadas, resumo } from './linhas.mjs';

export const RAIZ = join(fileURLToPath(import.meta.url), '..', '..', '..');
export const SAIDA = join(RAIZ, 'ferramentas', 'saida', 'cobertura');
const APP = 'app-matematica-9ano';
const PAINEL = 'painel-professor-9ano';

export function listar(pasta, filtro, fora = []) {
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (fora.some((f) => caminho.includes(f))) return [];
    return statSync(caminho).isDirectory() ? listar(caminho, filtro, fora) : (filtro(nome) ? [caminho] : []);
  });
}

// Código que conta: o do app, o do painel (menos as cópias do app) e as ferramentas (menos os testes).
export const fontes = () => [
  ...listar(join(RAIZ, APP, 'js'), (n) => n.endsWith('.js')),
  ...listar(join(RAIZ, PAINEL, 'js'), (n) => n.endsWith('.js'), ['/js/compartilhado', '/js/data']),
  ...listar(join(RAIZ, 'ferramentas'), (n) => n.endsWith('.mjs') && !n.endsWith('.test.mjs'), ['/saida']),
];

export const AREAS = [['app', APP], ['painel', PAINEL], ['ferramentas', 'ferramentas']];
export const destinoUnit = (area) => join(SAIDA, 'unit', area);

// Roda os unitários das 3 áreas medindo. Devolve as áreas que falharam.
export function rodarUnitarios() {
  const falhas = [];
  for (const [area, pasta] of AREAS) {
    const destino = destinoUnit(area);
    rmSync(destino, { recursive: true, force: true });
    const r = spawnSync('node', ['--test'], { cwd: join(RAIZ, pasta), env: { ...process.env, NODE_V8_COVERAGE: destino }, encoding: 'utf8', timeout: 900000 });
    const conta = (rot) => (r.stdout.match(new RegExp(`^# ${rot} (\\d+)`, 'm')) || [])[1] ?? '?';
    console.log(`unitários ${area}: ${conta('pass')} passaram, ${conta('fail')} falharam`);
    if (r.status !== 0) falhas.push(pasta);
  }
  return falhas;
}

// Roda os testes de ponta a ponta medindo as telas (Chrome) e o lado do Node (NODE_V8_COVERAGE).
// repeticoes > 0: o teste que falha roda de novo até N vezes; se passar numa delas é instável.
// pararNaFalha: para no primeiro teste que falhar (o veredito antes do main).
// Rodam 3 de cada vez (PISTAS), nunca juntos os que sobem servidor ou emulador na mesma porta (portasDoTeste).
export const destinoE2eNode = () => join(SAIDA, 'e2e-node');
const PISTAS = 3;

// Portas que um teste ocupa sozinho. 8080 é o app servido para todos; 8000 aparece como tempo de espera.
export function portasDoTeste(texto) {
  const portas = new Set((texto.match(/\b8[01]\d\d\b/g) ?? []).filter((p) => p !== '8080' && p !== '8000'));
  if (/auxiliar-(painel-)?nuvem|emulador/.test(texto) && ![...portas].some((p) => p.startsWith('818'))) portas.add('8185'); // porta de sempre do emulador
  if (texto.includes("'snapshots-2.0'")) portas.add('alunos fictícios'); // os que criam a mesma pasta de alunos de mentira também não rodam juntos
  if (texto.includes('RODA SOZINHO')) portas.add(SOZINHO); // mede tempo de tela: com outros disputando o computador, o número não vale
  return portas;
}
const SOZINHO = 'sozinho';

// Roda os itens em até "pistas" ao mesmo tempo, sem juntar dois que usem a mesma porta. fazer() devolve false para não começar mais nenhum.
export async function emPistas(itens, pistas, fazer) {
  const fila = [...itens], usando = new Set(), rodando = new Set();
  while (fila.length || rodando.size) {
    const i = rodando.size < pistas && !usando.has(SOZINHO)
      ? fila.findIndex((t) => ![...t.portas].some((p) => usando.has(p) || (p === SOZINHO && rodando.size))) : -1;
    if (i < 0) { await Promise.race(rodando); continue; }
    const [item] = fila.splice(i, 1);
    item.portas.forEach((p) => usando.add(p));
    const vez = fazer(item).then((segue) => { rodando.delete(vez); item.portas.forEach((p) => usando.delete(p)); if (segue === false) fila.length = 0; });
    rodando.add(vez);
  }
}

// O teste num processo próprio: { status, saida }. Passou de 400 s, é parado e conta como falha.
const processo = (arquivo, env) => new Promise((resolve) => {
  const p = spawn('node', [arquivo], { cwd: join(arquivo, '..', '..'), env, timeout: 400000 });
  let saida = '';
  for (const canal of [p.stdout, p.stderr]) canal.setEncoding('utf8').on('data', (t) => { saida += t; });
  p.on('close', (status) => resolve({ status, saida }));
});

export async function rodarPontaAPonta(escolhidos = [], { repeticoes = 0, pararNaFalha = false } = {}) {
  const destino = join(SAIDA, 'e2e');
  if (!escolhidos.length) for (const d of [destino, destinoE2eNode(), join(SAIDA, 'falhas-e2e.txt')]) rmSync(d, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  const servidor = spawn('python3', ['-m', 'http.server', '8080'], { cwd: join(RAIZ, APP), stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1500));
  const todos = [APP, PAINEL].flatMap((p) => listar(join(RAIZ, p, 'tests'), (n) => /^e2e-.*\.mjs$/.test(n))).sort();
  const lista = escolhidos.length ? todos.filter((a) => escolhidos.some((e) => a.endsWith(e))) : todos;
  const falhas = [];
  let instavel = false;
  try {
    await emPistas(lista.map((arquivo) => ({ arquivo, portas: portasDoTeste(readFileSync(arquivo, 'utf8')) })), PISTAS, async ({ arquivo }) => {
      const nome = arquivo.split('/').pop().replace('.mjs', '');
      for (const velho of listar(destino, (n) => n.startsWith(`${nome}--`))) rmSync(velho);
      const env = { ...process.env, COBERTURA_E2E: destino, COBERTURA_NOME: nome, NODE_V8_COVERAGE: destinoE2eNode() };
      const correr = async () => {
        const r = await processo(arquivo, env);
        if (r.status !== 0) appendFileSync(join(SAIDA, 'falhas-e2e.txt'), `\n===== ${nome}, ${new Date().toLocaleString('pt-BR')}\n${r.saida}`); // para descobrir o motivo depois
        return r.status === 0;
      };
      const ok = await correr();
      console.log(`${ok ? 'passou' : 'FALHOU'}  ${relative(RAIZ, arquivo)}`);
      if (ok) return true;
      let passou = false;
      for (let i = 0; i < repeticoes && !passou; i++) {
        passou = await correr();
        console.log(`  ${nome}, repetição ${i + 1}: ${passou ? 'passou' : 'falhou'}`);
      }
      instavel = instavel || passou;
      falhas.push(relative(RAIZ, arquivo));
      return !pararNaFalha;
    });
  } finally {
    servidor.kill();
  }
  writeFileSync(join(destino, 'falhas.txt'), falhas.join('\n'));
  return { falhas, instavel };
}

// Portas em que os testes do painel sobem o servidor (e2e-painel, e2e-planejar, e2e-instalavel); as outras são do app.
// App e painel têm arquivos com o mesmo nome (ui/comum.js...): a porta decide de quem é.
const PORTAS_PAINEL = ['8081', '8082', '8083', '8084', '8085', '8086', '8087', '8089', '8090', '8092', '8122', '8124', '8127', '8129']; // 8086: e2e-painel-cantos; 8087: e2e-painel-avisos; 8089: e2e-painel-hoje; 8090: e2e-painel-revisao; 8129: e2e-painel-contas; 8122, 8124 e 8127: painel com nuvem; 8092: cópia no e2e-versao

function arquivoDaUrl(url) {
  const u = new URL(url);
  const caminho = decodeURIComponent(u.pathname);
  for (const pasta of [APP, PAINEL]) {
    const i = caminho.indexOf(`/${pasta}/`);
    if (i >= 0) return join(RAIZ, pasta, caminho.slice(i + pasta.length + 2));
  }
  const rel = caminho.replace(/^\/+/, '');
  const primeiro = PORTAS_PAINEL.includes(u.port) ? PAINEL : APP;
  const outro = primeiro === APP ? PAINEL : APP;
  return existsSync(join(RAIZ, primeiro, rel)) ? join(RAIZ, primeiro, rel) : join(RAIZ, outro, rel);
}

// Lê as medições guardadas: { caminho -> [lista de funções do V8] } para unitários e ponta a ponta.
// Testes que rodam numa cópia do repositório (pasta temporária mat9-caixa-*) contam para o arquivo de verdade.
// A medição do Node traz sempre o arquivo inteiro (o trecho de fora tem o tamanho do texto). Se o tamanho não bate com o
// arquivo de verdade, ela veio de uma versão trocada numa caixa de teste (comando falso) ou de um arquivo que mudou: descarta.
const tamanhos = new Map();
export function mesmoArquivo(funcoes, caminho) {
  if (!tamanhos.has(caminho)) tamanhos.set(caminho, existsSync(caminho) ? readFileSync(caminho, 'utf8').length : -1);
  const fim = Math.max(0, ...funcoes.flatMap((f) => (f.ranges || []).map((r) => r.endOffset)));
  return fim === tamanhos.get(caminho);
}
const deCaixa = (caminho) => caminho.replace(/^.*\/mat9-caixa-[^/]+\//, `${RAIZ}/`);

export function lerMedicoes() {
  const unit = new Map();
  const e2e = new Map();
  const juntar = (mapa, caminho, funcoes) => { if (!mapa.has(caminho)) mapa.set(caminho, []); mapa.get(caminho).push(funcoes); };
  const lerNode = (pasta, mapa) => {
    for (const arq of listar(pasta, (n) => n.endsWith('.json'))) {
      for (const s of JSON.parse(readFileSync(arq, 'utf8')).result || []) {
        if (!s.url.startsWith('file:')) continue;
        const caminho = deCaixa(fileURLToPath(s.url));
        if (mesmoArquivo(s.functions, caminho)) juntar(mapa, caminho, s.functions);
      }
    }
  };
  lerNode(join(SAIDA, 'unit'), unit);
  lerNode(destinoE2eNode(), e2e); // o lado do Node dos testes de ponta a ponta conta como ponta a ponta
  for (const arq of listar(join(SAIDA, 'e2e'), (n) => n.endsWith('.json'))) {
    for (const s of JSON.parse(readFileSync(arq, 'utf8'))) juntar(e2e, arquivoDaUrl(s.url.split('?')[0]), s.functions);
  }
  return { unit, e2e };
}

export function medirArquivos({ unit, e2e }) {
  return fontes().map((caminho) => {
    const fonte = readFileSync(caminho, 'utf8');
    const codigo = linhasDeCodigo(fonte);
    const uniao = (lista = []) => lista.reduce((acc, f) => { for (const n of linhasExecutadas(fonte, f)) acc.add(n); return acc; }, new Set());
    const u = uniao(unit.get(caminho));
    const e = uniao(e2e.get(caminho));
    return { arquivo: relative(RAIZ, caminho), total: resumo(codigo, new Set([...u, ...e])), unit: resumo(codigo, u), e2e: resumo(codigo, e) };
  });
}

