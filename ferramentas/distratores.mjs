// Escolha realista da resposta de um aluno fictício (Fase 2, parte 2d).
// Cada questão tem um "perfil de distratores" fixo, igual para todos os alunos: um distrator atrai mais,
// e às vezes um nunca é escolhido. Assim o analisar-questoes.mjs (parte 2e) encontra padrões como numa turma real.

import { criarRng } from './simulador.mjs';

const LETRAS = ['A', 'B', 'C', 'D'];
// Pesos dos 3 distratores (somam 1); o zero é o distrator que ninguém escolhe.
const PADROES = [[0.6, 0.3, 0.1], [0.45, 0.45, 0.1], [0.7, 0.3, 0], [0.5, 0.35, 0.15], [0.8, 0.2, 0]];
const CHANCE_DIGITACAO_LIVRE = 0.2; // na numérica, erro fora dos erros previstos

// Número fixo a partir do texto (mesmo ID, mesmo número).
function hash(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

function sortearPeso(rng, pares) {
  let x = rng();
  for (const [valor, peso] of pares) {
    if ((x -= peso) < 0) return valor;
  }
  return pares.findLast(([, peso]) => peso > 0)[0];
}

function embaralhar(lista, rng) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

// Pesos dos erros possíveis da questão: [[resposta, peso], ...]. Fixos por questão.
export function pesosDosErros(q) {
  const rng = criarRng(hash(q.id));
  const padrao = PADROES[Math.floor(rng() * PADROES.length)];
  if (q.tipo === 'multipla_escolha') {
    const erradas = embaralhar(LETRAS.filter((l) => l !== q.correta), rng);
    return erradas.map((l, i) => [l, padrao[i]]);
  }
  if (q.tipo === 'numerica') {
    const previstos = embaralhar((q.erros_previstos || []).map((e) => e.resposta), rng);
    const soma = previstos.reduce((t, _, i) => t + (padrao[i] ?? 0), 0) || 1;
    return previstos.map((p, i) => [p, (padrao[i] ?? 0) / soma]);
  }
  return [[q.correta ? 'F' : 'V', 1]]; // verdadeiro ou falso: o erro é o oposto
}

// O que o aluno marcou ou digitou, como o app grava em "resposta".
export function escolherResposta(q, correta, rng) {
  if (q.tipo === 'verdadeiro_falso') return (q.correta === correta) ? 'V' : 'F';
  if (correta) return q.tipo === 'numerica' ? q.resposta : q.correta;
  const pesos = pesosDosErros(q);
  if (q.tipo === 'numerica' && (!pesos.length || rng() < CHANCE_DIGITACAO_LIVRE)) {
    const chute = 2 + Math.floor(rng() * 18); // um número qualquer, como um chute
    return String(String(chute) === q.resposta ? chute + 1 : chute);
  }
  return sortearPeso(rng, pesos);
}
