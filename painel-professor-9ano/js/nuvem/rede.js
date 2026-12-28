// Conversa do painel com o Firebase pelos endereços oficiais (REST), sem biblioteca.
// Erros viram uma palavra: 'rede' (sem internet ou serviço fora), 'negado' (as regras recusaram), 'login' (precisa entrar de novo).
import { projetoAtual } from './config.js';

const LIMITE_MS = 45000; // o ano inteiro de um aluno, num computador novo, pode demorar

export class ErroNuvem extends Error {
  constructor(tipo) { super(tipo); this.tipo = tipo; }
}

async function pedir(url, opcoes, tipoDoErro) {
  const corta = new AbortController();
  const relogio = setTimeout(() => corta.abort(), LIMITE_MS);
  try {
    const r = await fetch(url, { ...opcoes, signal: corta.signal, cache: 'no-store', credentials: 'omit' });
    const corpo = await r.json();
    if (r.ok) return corpo;
    throw new ErroNuvem(tipoDoErro(r.status, corpo) || 'rede');
  } catch (erro) {
    throw erro instanceof ErroNuvem ? erro : new ErroNuvem('rede');
  } finally { clearTimeout(relogio); }
}

const json = (corpo, extra = {}) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', ...extra }, body: JSON.stringify(corpo) });

// ---------- Login
// Troca o comprovante do Google (id_token) pelo login do Firebase: { uid, renovar, token }
export async function entrarComGoogle(idToken, nonce, pagina) {
  const r = await pedir(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${projetoAtual().apiKey}`,
    json({ postBody: new URLSearchParams({ id_token: idToken, providerId: 'google.com', nonce }).toString(), requestUri: pagina, returnSecureToken: true }),
    (status) => (status === 400 ? 'login' : null));
  return { uid: r.localId, renovar: r.refreshToken, token: r.idToken };
}

const ACESSO_PERDIDO = /^(TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN)/;

export async function renovarLogin(renovar) {
  const r = await pedir(`https://securetoken.googleapis.com/v1/token?key=${projetoAtual().apiKey}`,
    { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: renovar }) },
    (_status, corpo) => (ACESSO_PERDIDO.test(corpo.error?.message) ? 'login' : null));
  return { renovar: r.refresh_token, token: r.id_token };
}

// ---------- Banco
const base = () => `projects/${projetoAtual().projectId}/databases/(default)/documents`;
const endereco = (resto) => `https://firestore.googleapis.com/v1/${base()}${resto}`;
const cabecalho = (token) => ({ Authorization: `Bearer ${token}` });
const DO_BANCO = (status) => ({ 403: 'negado', 404: 'vazio' }[status]);

function deValor(v) {
  if ('integerValue' in v) return Number(v.integerValue);
  if ('mapValue' in v) return deCampos(v.mapValue.fields);
  return v.stringValue ?? v.timestampValue ?? null;
}
const deCampos = (campos = {}) => Object.fromEntries(Object.entries(campos).map(([k, v]) => [k, deValor(v)]));
const documento = (d) => ({ id: d.name.split('/').pop(), ...deCampos(d.fields) });

const paraValor = (v) => (v === null ? { nullValue: null } : v instanceof Date ? { timestampValue: v.toISOString() } : { stringValue: v });

export async function lerDocumento(token, caminho) {
  try {
    return documento(await pedir(endereco(`/${caminho}`), { headers: cabecalho(token) }, DO_BANCO));
  } catch (erro) {
    if (erro.tipo === 'vazio') return null;
    throw erro;
  }
}

// Busca numa coleção. filtro: { campo, depoisDe: hora } ou { campo, igual: texto ou null }; so: campos que interessam.
export async function buscar(token, colecao, { campo, depoisDe, igual, so } = {}) {
  const partes = colecao.split('/');
  const collectionId = partes.pop();
  const field = { fieldPath: campo };
  const where = depoisDe ? { fieldFilter: { field, op: 'GREATER_THAN', value: { timestampValue: depoisDe } } }
    : igual === null ? { unaryFilter: { field, op: 'IS_NULL' } }
      : igual ? { fieldFilter: { field, op: 'EQUAL', value: { stringValue: igual } } } : undefined;
  const structuredQuery = { from: [{ collectionId }], ...(where ? { where } : {}), ...(so ? { select: { fields: so.map((fieldPath) => ({ fieldPath })) } } : {}) };
  const linhas = await pedir(endereco(`${partes.map((p) => `/${p}`).join('')}:runQuery`), json({ structuredQuery }, cabecalho(token)), DO_BANCO);
  return linhas.filter((l) => l.document).map((l) => documento(l.document));
}

// Grava tudo junto ou nada. escritas: [{ apagar: caminho }], [{ criar: caminho, dados, hora: 'campo com a hora do servidor' }]
// ou [{ trocar: caminho, dados, hora }], que grava por cima do que houver
export async function gravar(token, escritas) {
  const writes = escritas.map(({ apagar, criar, trocar, dados, hora }) => (apagar ? { delete: `${base()}/${apagar}` } : {
    update: { name: `${base()}/${criar ?? trocar}`, fields: Object.fromEntries(Object.entries(dados).map(([k, v]) => [k, paraValor(v)])) },
    ...(criar ? { currentDocument: { exists: false } } : {}), updateTransforms: [{ fieldPath: hora, setToServerValue: 'REQUEST_TIME' }]
  }));
  await pedir(endereco(':commit'), json({ writes }, cabecalho(token)), DO_BANCO);
}
