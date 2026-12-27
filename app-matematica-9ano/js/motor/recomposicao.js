// Missão extra (recomposição, 27/12/2026): para o aluno abaixo de 50% nas últimas 10 respostas de uma habilidade, com 5
// ou mais respondidas. Uma lição curta e 5 questões (4 fáceis e 1 média). Regras puras, sem tela nem banco.
// O aluno nunca lê "dificuldade" nem "reforço": para ele é só uma missão a mais.

import { MIN_SITUACAO } from './dominio.js';
import { ordenarHabilidades } from './liberacao.js';
import { montarTreino } from './missao.js';
import { CURVA_ADAPTADA, semDificeis } from './trilha-adaptada.js';

export const MOEDAS_EXTRA = 10;

// Habilidade da missão extra de hoje (a mais antiga na ordem do ano) ou null. Precisa ter lição.
// abertas = códigos já liberados: com habilidade fechada as 5 questões não abririam. feitaEm = dia da última; uma por dia. teste: no app de teste aparece sempre, para o professor ver.
export function escolherExtra({ habilidades, abertas, dominio, licoes, dia, feitaEm = null, teste = false }) {
  if (feitaEm === dia && !teste) return null;
  const comLicao = ordenarHabilidades(habilidades).filter((h) => abertas.includes(h.codigo)).map((h) => ({ ...h, licao: licoes.find((l) => l.habilidade === h.codigo)?.id })).filter((h) => h.licao);
  const precisa = new Set(dominio.filter((d) => d.situacao === 'reforco' && d.ultimas.length >= MIN_SITUACAO).map((d) => d.habilidade));
  const h = comLicao.find((x) => precisa.has(x.codigo)) ?? (teste ? comLicao[0] : null);
  return h ? { codigo: h.codigo, titulo: h.titulo, licao: h.licao } : null;
}

export const montarExtra = (estado, habilidade, rand = Math.random) =>
  montarTreino(semDificeis(estado), habilidade, rand, CURVA_ADAPTADA.length, CURVA_ADAPTADA);
