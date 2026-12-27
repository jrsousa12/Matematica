// Banco Firestore de verdade rodando só nesta máquina (emulador oficial do Google, em Java), para testar as regras
// sem projeto criado e sem internet depois da primeira vez. Sem npm: baixa o emulador uma vez e conversa por HTTP.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const VERSAO = 'cloud-firestore-emulator-v1.22.0.jar';
const SHA256 = '9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c'; // do pacote oficial firebase-tools 15 (Java 21)
const PASTA = join(homedir(), '.cache', 'firebase', 'emulators');
const PROJETO = 'demo-mat9';
const LIGADO = process.env.EMULADOR_LIGADO; // porta de um emulador já ligado (para rodar muitas vezes seguidas)
const PORTA = Number(LIGADO || process.env.EMULADOR_PORTA || 8185);
const RAIZ = `http://127.0.0.1:${PORTA}`;
const BANCO = `projects/${PROJETO}/databases/(default)/documents`;

async function obterJar() {
  const jar = join(PASTA, VERSAO);
  if (!existsSync(jar)) {
    const r = await fetch(`https://storage.googleapis.com/firebase-preview-drop/emulator/${VERSAO}`);
    if (!r.ok) throw new Error(`não foi possível baixar o emulador (${r.status})`);
    mkdirSync(PASTA, { recursive: true });
    writeFileSync(`${jar}.parcial`, Buffer.from(await r.arrayBuffer()));
    renameSync(`${jar}.parcial`, jar);
  }
  const soma = createHash('sha256').update(readFileSync(jar)).digest('hex');
  if (soma !== SHA256) throw new Error(`emulador com conteúdo inesperado: apague ${jar} e rode de novo`);
  return jar;
}

export async function ligar() {
  if (LIGADO) return { desligar: () => {} };
  const java = spawn('java', ['-jar', await obterJar(), '--host', '127.0.0.1', '--port', String(PORTA), '--project_id', PROJETO], { stdio: 'ignore' });
  let falha = null;
  java.on('error', (e) => { falha = new Error(`Java não encontrado: ${e.message}`); });
  java.on('exit', (c) => { falha ??= new Error(`o emulador parou (${c}); a porta ${PORTA} está livre?`); });
  for (let i = 0; i < 150; i++) {
    if (falha) throw falha;
    if (await fetch(RAIZ).then((r) => r.ok, () => false)) return { desligar: () => java.kill() };
    await new Promise((r) => setTimeout(r, 200));
  }
  java.kill();
  throw new Error('o emulador não respondeu em 30 s');
}

export async function carregarRegras(texto) {
  const r = await fetch(`${RAIZ}/emulator/v1/projects/${PROJETO}:securityRules`, { method: 'PUT',
    body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: texto }] } }) });
  const corpo = await r.text();
  if (!r.ok || /"severity":\s*"(ERROR|WARNING)"/.test(corpo)) throw new Error(`regras com erro: ${corpo}`);
}

export const limpar = () => fetch(`${RAIZ}/emulator/v1/${BANCO}`, { method: 'DELETE' });

// Crachás de mentira que o emulador aceita. "dono" passa por cima das regras (prepara o cenário).
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
export function entrar(uid, metodo, { minutosAtras = 0, ...extra } = {}) {
  const agora = Math.floor(Date.now() / 1000);
  return `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ iss: `https://securetoken.google.com/${PROJETO}`, aud: PROJETO, sub: uid, user_id: uid,
    iat: agora, exp: agora + 3600, auth_time: agora - minutosAtras * 60, firebase: { sign_in_provider: metodo, identities: {} }, ...extra })}.`;
}
export const DONO = 'owner';
export const AGORA = Symbol('hora do servidor');

function valor(v) {
  if (v === null) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(valor) } };
  if (typeof v === 'object') return { mapValue: { fields: campos(v) } };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  return { stringValue: v };
}
const campos = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== AGORA).map(([k, v]) => [k, valor(v)]));

async function pedir(cracha, caminho, corpo) {
  const r = await fetch(`${RAIZ}/v1/${caminho}`, { method: corpo ? 'POST' : 'GET', body: corpo && JSON.stringify(corpo),
    headers: cracha ? { Authorization: `Bearer ${cracha}` } : {} });
  if (r.ok) return 'permitido';
  const texto = await r.text();
  if (r.status === 403) return 'negado';
  return r.status === 404 ? 'não existe' : `erro ${r.status}: ${texto.slice(0, 300)}`;
}

// Gravações: [caminho, dados] cria ou troca o documento inteiro; [caminho, null] apaga. Todas juntas ou nenhuma.
export const gravar = (cracha, ...lista) => pedir(cracha, `${BANCO}:commit`, { writes: lista.map(([caminho, dados]) => {
  const name = `${BANCO}/${caminho}`;
  if (dados === null) return { delete: name };
  const horas = Object.keys(dados).filter((k) => dados[k] === AGORA);
  return { update: { name, fields: campos(dados) }, updateTransforms: horas.map((k) => ({ fieldPath: k, setToServerValue: 'REQUEST_TIME' })) };
}) });
export const ler = (cracha, caminho) => pedir(cracha, `${BANCO}/${caminho}`);
export function listar(cracha, colecao, grupo = false) {
  const partes = colecao.split('/');
  const collectionId = partes.pop();
  return pedir(cracha, `${[BANCO, ...partes].join('/')}:runQuery`, { structuredQuery: { from: [{ collectionId, allDescendants: grupo }] } });
}
