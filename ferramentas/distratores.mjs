// Escolha realista da resposta de um aluno fictício (Fase 2, parte 2d).
// Cada questão tem um "perfil de distratores" fixo, igual para todos os alunos: um distrator atrai mais,
// e às vezes um nunca é escolhido. Assim o analisar-questoes.mjs (parte 2e) encontra padrões como numa turma real.

import { criarRng } from './simulador.mjs';

const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const LETRA = ['multipla_escolha', 'lacuna', 'predicao']; // tipos que gravam uma letra
// Pesos dos 3 distratores (somam 1; nas de 5 alternativas o 4º herda metade do 1º); o zero é o distrator que ninguém escolhe.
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
  if (LETRA.includes(q.tipo)) {
    const erradas = embaralhar(LETRAS.slice(0, q.alternativas?.length ?? 4).filter((l) => l !== q.correta), rng);
    const pesos = erradas.length === 4 ? [padrao[0] / 2, padrao[1], padrao[2], padrao[0] / 2] : padrao;
    return erradas.map((l, i) => [l, pesos[i]]);
  }
  if (q.tipo === 'numerica') {
    const previstos = embaralhar((q.erros_previstos || []).map((e) => e.resposta), rng);
    const soma = previstos.reduce((t, _, i) => t + (padrao[i] ?? 0), 0) || 1;
    return previstos.map((p, i) => [p, (padrao[i] ?? 0) / soma]);
  }
  if (q.tipo === 'verdadeiro_falso') return [[q.correta ? 'F' : 'V', 1]]; // o erro é o oposto
  const erros = embaralhar(errosDosTiposNovos(q), rng);
  const soma = erros.reduce((t, _, i) => t + (padrao[i] ?? 0), 0) || 1;
  return erros.map((e, i) => [e, (padrao[i] ?? 0) / soma]);
}

// Erros possíveis dos tipos novos, já como o app grava a resposta (seção 10 do schema-2.0.md).
function errosDosTiposNovos(q) {
  if (q.tipo === 'analise_erro') return q.linhas.map((_, i) => String(i + 1)).filter((v) => v !== String(q.correta));
  if (q.tipo === 'ordenar') { // troca de dois vizinhos
    return q.correta.slice(0, -1).map((_, i) => { const l = q.correta.map(String); [l[i], l[i + 1]] = [l[i + 1], l[i]]; return l.join(' | '); });
  }
  if (q.tipo === 'ligar_pares') { // troca o lado direito de dois itens
    return q.correta.slice(0, -1).map((_, i) => { const d = q.correta.map((p) => String(p[1])); [d[i], d[i + 1]] = [d[i + 1], d[i]];
      return q.correta.map((p, k) => `${p[0]} = ${d[k]}`).join(' | '); });
  }
  // cálculo guiado: erra um passo, com o erro previsto dele ou um número qualquer
  return q.correta.map((_, i) => { const l = q.correta.map(String);
    l[i] = String(q.erros_previstos?.[i]?.[0]?.resposta ?? (String(l[i]) === '99' ? '98' : '99')); return l.join(' | '); });
}

// A resposta certa, como o app grava.
function respostaCertaGravada(q) {
  if (q.tipo === 'numerica') return q.resposta;
  if (q.tipo === 'ordenar' || q.tipo === 'calculo_guiado') return q.correta.map(String).join(' | ');
  if (q.tipo === 'ligar_pares') return q.correta.map((p) => `${p[0]} = ${p[1]}`).join(' | ');
  return String(q.correta);
}

// O que o aluno marcou ou digitou, como o app grava em "resposta".
export function escolherResposta(q, correta, rng) {
  if (q.tipo === 'verdadeiro_falso') return (q.correta === correta) ? 'V' : 'F';
  if (correta) return respostaCertaGravada(q);
  const pesos = pesosDosErros(q);
  if (q.tipo === 'numerica' && (!pesos.length || rng() < CHANCE_DIGITACAO_LIVRE)) {
    const chute = 2 + Math.floor(rng() * 18); // um número qualquer, como um chute
    return String(String(chute) === q.resposta ? chute + 1 : chute);
  }
  return sortearPeso(rng, pesos);
}
