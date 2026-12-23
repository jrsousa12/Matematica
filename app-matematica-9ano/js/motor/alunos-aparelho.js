// Celular compartilhado: regras da lista de alunos do aparelho. Funções puras (não gravam nada).
// Um aluno da lista: { n, nome, sal, senha, usados? } (usados: códigos A-XXXX já gastos, motor/senha-esquecida.js), com "senha" já embaralhada (js/db/alunos-aparelho.js), nunca a escrita.
// Lista vazia ou com um só aluno: o app não pergunta quem vai estudar.
import { MAX_ALUNOS } from '../util/aluno-ativo.js';

export const senhaValida = (senha) => /^[0-9]{4}$/.test(String(senha ?? ''));

const alunoValido = (a) => Boolean(a) && Number.isInteger(a.n) && a.n >= 1 && a.n <= MAX_ALUNOS
  && typeof a.nome === 'string' && a.nome.trim() !== '';

// Lista lida do aparelho: descarta o que estiver estragado ou repetido e põe em ordem.
export function normalizarLista(lista) {
  if (!Array.isArray(lista)) return [];
  const porNumero = new Map();
  for (const a of lista) {
    if (!alunoValido(a) || porNumero.has(a.n)) continue;
    const usados = Array.isArray(a.usados) ? a.usados.filter((c) => typeof c === 'string') : [];
    porNumero.set(a.n, { n: a.n, nome: a.nome.trim(), sal: a.sal || null, senha: a.senha || null, ...(usados.length ? { usados } : {}) });
  }
  return [...porNumero.values()].sort((a, b) => a.n - b.n);
}

export const precisaEscolher = (lista) => lista.length > 1;

// Menor número livre, ou null com o aparelho cheio.
export function proximoNumero(lista) {
  for (let n = 1; n <= MAX_ALUNOS; n++) if (!lista.some((a) => a.n === n)) return n;
  return null;
}

// Põe o aluno na lista ou, se o número já existe, troca os dados dele.
export function guardarAluno(lista, aluno) {
  if (!alunoValido(aluno)) throw new RangeError('aluno sem nome ou com número fora de 1 a 4');
  return normalizarLista([aluno, ...lista.filter((a) => a.n !== aluno.n)]);
}

// Compara sem ligar para maiúsculas, acentos e espaços a mais.
const semAcento = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
export const nomeRepetido = (lista, nome) => lista.some((a) => semAcento(a.nome) === semAcento(nome));
export const primeiroNome = (nome) => String(nome ?? '').trim().split(/\s+/)[0];

export const tirarAluno = (lista, n) => lista.filter((a) => a.n !== n);
