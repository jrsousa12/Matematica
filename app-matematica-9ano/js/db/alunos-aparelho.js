// Celular compartilhado: a lista de alunos do aparelho e a senha de cada um, no localStorage (fora do banco, porque é ela
// que diz qual banco abrir). Não entra na exportação. A senha de 4 números evita confusão entre colegas; não é proteção forte.
import { chave } from '../util/ambiente.js';
import { CHAVE_ATIVO, NUMERO_ATIVO } from '../util/aluno-ativo.js';
import { guardarAluno, normalizarLista, senhaValida } from '../motor/alunos-aparelho.js';

const CHAVE_LISTA = chave('mat9_alunos');
const VOLTAS = 100000;

const emHex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function embaralhar(senha, sal) {
  const texto = new TextEncoder();
  const base = await crypto.subtle.importKey('raw', texto.encode(senha), 'PBKDF2', false, ['deriveBits']);
  return emHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: texto.encode(sal), iterations: VOLTAS }, base, 256));
}

export function lerAlunos() {
  try { return normalizarLista(JSON.parse(localStorage.getItem(CHAVE_LISTA) || '[]')); } catch { return []; }
}

// Diferente das preferências, aqui a falha ao gravar não é engolida: sem a lista, o aluno novo não seria achado depois.
export function gravarAlunos(lista) {
  const v = normalizarLista(lista);
  localStorage.setItem(CHAVE_LISTA, JSON.stringify(v));
  return v;
}

// Põe o aluno na lista (ou troca o nome e a senha dele). codigoUsado: o código do professor que permitiu a troca; é gravado
// junto com a senha nova, para um não valer sem o outro.
export async function registrarAluno({ n, nome, senha, codigoUsado }) {
  if (!senhaValida(senha)) throw new RangeError('a senha precisa ter 4 números');
  const sal = emHex(crypto.getRandomValues(new Uint8Array(8)));
  const embaralhada = await embaralhar(senha, sal);
  const lista = lerAlunos();
  const usados = [...(lista.find((a) => a.n === n)?.usados || []), ...(codigoUsado ? [codigoUsado] : [])];
  return gravarAlunos(guardarAluno(lista, { n, nome, sal, senha: embaralhada, usados }));
}

// Aluno sem senha guardada (apagada pelo código do professor) não passa por aqui: a tela pede uma senha nova.
export async function conferirSenha(n, senha) {
  const aluno = lerAlunos().find((a) => a.n === n);
  if (!aluno?.senha || !senhaValida(senha)) return false;
  return (await embaralhar(senha, aluno.sal)) === aluno.senha;
}

// Marca quem vai usar. Só vale depois de recarregar o app: o banco é escolhido na abertura.
export function marcarAtivo(n) {
  localStorage.setItem(CHAVE_ATIVO, String(n));
}

// Quem já entrou com a senha nesta visita (some ao fechar o app): recarregar a página não pergunta de novo.
const CHAVE_ENTROU = chave('mat9_entrou');

export function jaEntrou() {
  try { return sessionStorage.getItem(CHAVE_ENTROU) === String(NUMERO_ATIVO); } catch { return false; }
}

export function marcarEntrada(n) {
  try { sessionStorage.setItem(CHAVE_ENTROU, String(n)); } catch { /* o app pergunta de novo ao recarregar */ }
}

function recarregarNoInicio() {
  history.replaceState(null, '', '#/home');
  location.reload();
}

// Abre o app no banco do aluno n, já com a senha conferida.
export function abrirComo(n) {
  marcarAtivo(n);
  marcarEntrada(n);
  recarregarNoInicio();
}

// "Trocar de aluno": volta para "Quem vai estudar?".
export function sairDoAluno() {
  try { sessionStorage.removeItem(CHAVE_ENTROU); } catch { /* sem armazenamento: já pergunta */ }
  recarregarNoInicio();
}

// O nome da lista acompanha o do cadastro do aluno ativo (com um aluno só não há lista, e nada muda).
export function sincronizarNome(nome) {
  const lista = lerAlunos();
  const aluno = lista.find((a) => a.n === NUMERO_ATIVO);
  if (!aluno || !nome || aluno.nome === nome) return;
  try { gravarAlunos(guardarAluno(lista, { ...aluno, nome })); } catch { /* fica o nome de antes */ }
}
