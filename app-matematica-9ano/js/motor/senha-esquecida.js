// Senha esquecida no celular compartilhado: o código "A-XXXX" que o professor gera no painel e o aluno digita no celular.
// Funções puras, sem internet. As 2 primeiras letras são um sorteio (para gerar outro código quando precisar); as 2 últimas
// conferem o sorteio com o código do aluno (o RA de 6 letras e números). Por isso o código de um aluno não serve para outro.
// Evita confusão entre colegas; não é proteção forte.
import { ALFABETO } from './liberacao.js';

export const MAX_SORTEIO_SENHA = 1023;

const par = (n) => ALFABETO[(n >> 5) & 31] + ALFABETO[n & 31];

export const limparRa = (ra) => String(ra ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '');
export const raValido = (ra) => /^[0-9A-Z]{4,20}$/.test(limparRa(ra));

function conferencia(ra, sorteio) {
  let h = 2166136261;
  for (const c of `${limparRa(ra)}|${sorteio}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
  return ((h ^ (h >>> 15)) >>> 0) % 1024;
}

export function criarCodigoSenha(ra, sorteio) {
  if (!raValido(ra)) throw new RangeError('código do aluno inválido');
  if (!Number.isInteger(sorteio) || sorteio < 0 || sorteio > MAX_SORTEIO_SENHA) throw new RangeError('sorteio fora de 0 a 1023');
  return `A-${par(sorteio)}${par(conferencia(ra, sorteio))}`;
}

// Lê o que o aluno digitou (aceita minúsculas, espaços e a falta do tracinho; o A é obrigatório).
// usados: códigos que este aluno já gastou neste celular. Devolve { valido, usado, codigo }.
export function lerCodigoSenha(texto, ra, usados = []) {
  const t = String(texto ?? '').toUpperCase().replace(/[\s-]/g, '');
  if (t.length !== 5 || t[0] !== 'A' || [...t.slice(1)].some((c) => !ALFABETO.includes(c))) return { valido: false, usado: false };
  const codigo = `A-${t.slice(1)}`;
  const sorteio = (ALFABETO.indexOf(t[1]) << 5) | ALFABETO.indexOf(t[2]);
  if (!raValido(ra) || criarCodigoSenha(ra, sorteio) !== codigo) return { valido: false, usado: false };
  const usado = usados.includes(codigo);
  return { valido: !usado, usado, codigo };
}
