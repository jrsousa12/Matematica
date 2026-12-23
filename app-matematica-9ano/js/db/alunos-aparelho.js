// Celular compartilhado: a lista de alunos do aparelho e a senha de cada um, no localStorage (fora do banco, porque é ela
// que diz qual banco abrir). Não entra na exportação. A senha de 4 números evita confusão entre colegas; não é proteção forte.
import { chave } from '../util/ambiente.js';
import { CHAVE_ATIVO } from '../util/aluno-ativo.js';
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

// Põe o aluno na lista (ou troca o nome e a senha dele).
export async function registrarAluno({ n, nome, senha }) {
  if (!senhaValida(senha)) throw new RangeError('a senha precisa ter 4 números');
  const sal = emHex(crypto.getRandomValues(new Uint8Array(8)));
  return gravarAlunos(guardarAluno(lerAlunos(), { n, nome, sal, senha: await embaralhar(senha, sal) }));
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
