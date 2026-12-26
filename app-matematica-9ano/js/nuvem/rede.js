// Conversa com o Firebase pelos endereços oficiais (REST), sem biblioteca: login anônimo, leitura e gravação.
// Erros viram uma palavra: 'rede' (sem internet ou serviço fora), 'negado' (as regras recusaram), 'login' (acesso perdido).
import { projetoAtual } from './config.js';
import { campos } from '../motor/nuvem.js';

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

const DO_BANCO = (status) => ({ 403: 'negado', 404: 'vazio' }[status]);

// Lê um documento de textos simples; null quando não existe.
export async function lerDocumento(token, caminho) {
  try {
    const r = await pedir(`https://firestore.googleapis.com/v1/${base()}/${caminho}`, { headers: autorizar(token) }, DO_BANCO);
    return Object.fromEntries(Object.entries(r.fields).map(([k, v]) => [k, v.stringValue ?? null]));
  } catch (erro) {
    if (erro.tipo === 'vazio') return null;
    throw erro;
  }
}

// Grava tudo junto ou nada. escritas: [{ caminho, dados, hora: 'campo com a hora do servidor', so: ['campos a mudar'], novo }]
export async function gravar(token, escritas) {
  const writes = escritas.map(({ caminho, dados, hora, so, novo }) => ({
    update: { name: `${base()}/${caminho}`, fields: campos(dados) },
    ...(so ? { updateMask: { fieldPaths: so } } : {}),
    ...(novo ? { currentDocument: { exists: false } } : {}),
    updateTransforms: [{ fieldPath: hora, setToServerValue: 'REQUEST_TIME' }]
  }));
  await pedir(`https://firestore.googleapis.com/v1/${base()}:commit`, json({ writes }, autorizar(token)), DO_BANCO);
}
