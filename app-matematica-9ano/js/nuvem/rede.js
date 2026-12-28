// Conversa com o Firebase pelos endereços oficiais (REST), sem biblioteca: login anônimo, leitura e gravação.
// Erros viram uma palavra: 'rede' (sem internet ou serviço fora), 'negado' (as regras recusaram), 'login' (acesso perdido),
// 'mudou' (outro celular gravou antes).
import { projetoAtual } from './config.js';
import { campos, deCampos } from '../motor/nuvem.js';

const LIMITE_MS = 15000;

export class ErroNuvem extends Error {
  constructor(tipo) { super(tipo); this.tipo = tipo; }
}

async function pedir(url, opcoes, tipos) {
  const corta = new AbortController();
  const relogio = setTimeout(() => corta.abort(), LIMITE_MS);
  try {
    const r = await fetch(url, { ...opcoes, signal: corta.signal, cache: 'no-store', credentials: 'omit' });
    const corpo = await r.json();
    if (r.ok) return corpo;
    throw new ErroNuvem(tipos(r.status, corpo) || 'rede');
  } catch (erro) {
    throw erro instanceof ErroNuvem ? erro : new ErroNuvem('rede');
  } finally { clearTimeout(relogio); }
}

const json = (corpo, extra = {}) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', ...extra }, body: JSON.stringify(corpo) });
const base = () => `projects/${projetoAtual().projectId}/databases/(default)/documents`;
const autorizar = (token) => ({ Authorization: `Bearer ${token}` });

// Login anônimo novo: { uid, renovar, token }
export async function criarLogin() {
  const r = await pedir(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${projetoAtual().apiKey}`, json({ returnSecureToken: true }), () => null);
  return { uid: r.localId, renovar: r.refreshToken, token: r.idToken };
}

// Só estes avisos querem dizer que o login acabou; qualquer outro erro é do serviço, e o app tenta de novo depois.
const ACESSO_PERDIDO = /^(TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN)/;

// Crachá novo (vale 1 hora) a partir do que ficou guardado.
export async function renovarLogin(renovar) {
  const r = await pedir(`https://securetoken.googleapis.com/v1/token?key=${projetoAtual().apiKey}`,
    { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: renovar }) }, (_status, corpo) => (ACESSO_PERDIDO.test(corpo.error?.message) ? 'login' : null));
  return { renovar: r.refresh_token, token: r.id_token };
}

const MUDOU = ['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED'];
const DO_BANCO = (status, corpo) => (MUDOU.includes(corpo.error?.status) ? 'mudou' : { 403: 'negado', 404: 'vazio' }[status]);

// Lê um documento; null quando não existe. Em "versao" vem a hora da última gravação, que serve de senha para gravar por cima.
export async function lerDocumento(token, caminho) {
  try {
    const r = await pedir(`https://firestore.googleapis.com/v1/${base()}/${caminho}`, { headers: autorizar(token) }, DO_BANCO);
    return { ...deCampos(r.fields), versao: r.updateTime };
  } catch (erro) {
    if (erro.tipo === 'vazio') return null;
    throw erro;
  }
}

// Grava tudo junto ou nada. escritas: [{ caminho, dados, hora: 'campo com a hora do servidor', so: ['campos a mudar'],
// novo: só se não existir; versao: só se ninguém gravou depois dela }]. Devolve a versão nova de cada documento.
export async function gravar(token, escritas) {
  const writes = escritas.map(({ caminho, dados, hora, so, novo, versao }) => ({
    update: { name: `${base()}/${caminho}`, fields: campos(dados) },
    ...(so ? { updateMask: { fieldPaths: so } } : {}),
    ...(novo ? { currentDocument: { exists: false } } : versao ? { currentDocument: { updateTime: versao } } : {}),
    updateTransforms: [{ fieldPath: hora, setToServerValue: 'REQUEST_TIME' }]
  }));
  const r = await pedir(`https://firestore.googleapis.com/v1/${base()}:commit`, json({ writes }, autorizar(token)), DO_BANCO);
  return r.writeResults.map((w) => w.updateTime);
}

// Dias gravados depois da hora "desde" (todos, sem ela): [{ id, enviado_em }], sem o conteúdo.
export const listarDias = (token, raiz, desde) => listar(token, raiz, 'dias', 'enviado_em', desde, true);
// O que o professor devolveu depois da hora "desde": [{ id, marca, comentario, resposta_em, corrigida_em }].
export const listarCorrecoes = (token, raiz, desde) => listar(token, raiz, 'correcoes', 'corrigida_em', desde);

async function listar(token, raiz, collectionId, fieldPath, desde, soAHora) {
  const field = { fieldPath };
  const structuredQuery = { from: [{ collectionId }], ...(soAHora ? { select: { fields: [field] } } : {}),
    ...(desde ? { where: { fieldFilter: { field, op: 'GREATER_THAN', value: { timestampValue: desde } } } } : {}) };
  const linhas = await pedir(`https://firestore.googleapis.com/v1/${base()}/${raiz}:runQuery`, json({ structuredQuery }, autorizar(token)), DO_BANCO);
  return linhas.filter((l) => l.document).map(({ document: d }) => ({ id: d.name.split('/').pop(), ...deCampos(d.fields) }));
}

// Vários dias de uma vez: [{ id, enviado_em, sessoes, respostas }].
export async function lerDias(token, raiz, ids) {
  const documents = ids.map((id) => `${base()}/${raiz}/dias/${id}`);
  const linhas = await pedir(`https://firestore.googleapis.com/v1/${base()}:batchGet`, json({ documents }, autorizar(token)), DO_BANCO);
  return linhas.filter((l) => l.found).map(({ found: d }) => ({ id: d.name.split('/').pop(), ...deCampos(d.fields) }));
}
