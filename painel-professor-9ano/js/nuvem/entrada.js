// Entrada do professor com a conta Google, sem biblioteca: a página vai ao Google e volta com um comprovante (id_token),
// que o Firebase confere. A senha nunca passa pelo painel. A entrada vale até fechar a aba, e no máximo 12 horas.
import { projetoAtual } from './config.js';
import { entrarComGoogle, renovarLogin, lerDocumento, ErroNuvem } from './rede.js';
import { chave } from '../util/ambiente.js';

const ENTRADA = chave('painel_nuvem_entrada');
const PEDIDO = chave('painel_nuvem_pedido');
const VALIDADE_MS = 12 * 3600 * 1000;
const RECENTE_MS = 50 * 60 * 1000; // apagar pede entrada com menos de 1 hora (firebase/firestore.rules); 10 min de folga
const CRACHA_MS = 50 * 60 * 1000;
let cracha = null; // { token, ate }: só na memória

const ler = (k) => JSON.parse(sessionStorage.getItem(k) || 'null');
const guardar = (k, v) => sessionStorage.setItem(k, JSON.stringify(v));
const sorteio = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join('');
const resumo = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const pagina = () => location.origin + location.pathname.replace(/index\.html$/, '');

export function sair() {
  cracha = null;
  sessionStorage.removeItem(ENTRADA);
}

export function entrou() {
  const e = ler(ENTRADA);
  if (!e) return false;
  if (Date.now() - e.desde < VALIDADE_MS) return true;
  sair();
  return false;
}

// Entrou há pouco tempo? Sem isso o banco recusa apagar.
export const precisaConfirmar = () => !entrou() || Date.now() - ler(ENTRADA).desde > RECENTE_MS;

// Leva ao Google. para: { aba, apagar } diz a que pergunta voltar depois (ui/janela-apagar.js). "estado" e "nonce" provam, na volta, que a resposta é deste pedido.
export async function irParaGoogle(para = null) {
  const pedido = { estado: sorteio(), nonce: sorteio(), para };
  guardar(PEDIDO, pedido);
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({ client_id: projetoAtual().clientId, redirect_uri: pagina(), response_type: 'id_token', scope: 'openid email',
    state: pedido.estado, nonce: await resumo(pedido.nonce), prompt: 'select_account' });
  location.assign(url);
}

// Voltou do Google? Tira o comprovante do endereço na hora e devolve os dados dele (ou null, se não é uma volta).
export function lerVolta() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (!p.has('state') || !(p.has('id_token') || p.has('error'))) return null;
  const para = ler(PEDIDO)?.para ?? null;
  history.replaceState(null, '', `${location.pathname}#/${para?.aba === 'config' ? 'config' : 'turma'}`);
  return { estado: p.get('state'), comprovante: p.get('id_token'), para };
}

// Termina a entrada: 'ok', 'cancelou', 'rede', 'recusado' ou { naoLiberada: número da conta }.
export async function concluirEntrada({ estado, comprovante }) {
  const pedido = ler(PEDIDO);
  sessionStorage.removeItem(PEDIDO);
  if (!comprovante) return 'cancelou';
  if (!pedido || pedido.estado !== estado) return 'recusado';
  try {
    const { uid, renovar, token } = await entrarComGoogle(comprovante, pedido.nonce, pagina());
    if (!(await lerDocumento(token, `professores/${uid}`))) return { naoLiberada: uid };
    guardar(ENTRADA, { renovar, desde: Date.now() });
    cracha = { token, ate: performance.now() + CRACHA_MS };
    return 'ok';
  } catch (erro) { return erro.tipo === 'rede' ? 'rede' : 'recusado'; }
}

export async function obterToken() {
  if (!entrou()) throw new ErroNuvem('login');
  if (cracha && performance.now() < cracha.ate) return cracha.token;
  const e = ler(ENTRADA);
  const r = await renovarLogin(e.renovar);
  guardar(ENTRADA, { ...e, renovar: r.renovar });
  cracha = { token: r.token, ate: performance.now() + CRACHA_MS };
  return cracha.token;
}
