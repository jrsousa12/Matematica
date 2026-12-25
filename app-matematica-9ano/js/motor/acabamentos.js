// Acabamento das figurinhas e das cartas (V4, decisões do professor de 25/12/2026). Funções puras.
// Nível 0 = ainda não ganhou; 1 = Vibrante; 2 = Vitral; 3 = Metálico.
// Figurinha: a medalha da habilidade manda (bronze, prata, ouro). Carta: 1×, 1,5× e 2× a meta de acertos.
// O nível nunca cai: a medalha não se perde e os acertos só aumentam. Só a escolha do aluno é guardada.

export const ACABAMENTOS = [
  { nivel: 1, id: 'vibrante', nome: 'Vibrante', medalha: 'bronze', vezes: 1 },
  { nivel: 2, id: 'vitral', nome: 'Vitral', medalha: 'prata', vezes: 1.5 },
  { nivel: 3, id: 'metalico', nome: 'Metálico', medalha: 'ouro', vezes: 2 }
];

// d = registro de domínio da habilidade. "dominada" sem medalha (dados antigos) vale prata.
export function nivelDaFigurinha(d) {
  const daMedalha = ACABAMENTOS.find((a) => a.medalha === d?.medalha)?.nivel ?? 0;
  return Math.max(daMedalha, d?.situacao === 'dominada' ? 2 : 0);
}

export const acertosDoNivel = (meta, nivel) => Math.ceil(meta * ACABAMENTOS[nivel - 1].vezes);

// doBau: a carta tirada do baú já vale o Vibrante, mesmo antes da meta.
export function nivelDaCarta(meta, acertos = 0, doBau = false) {
  const alcancados = ACABAMENTOS.filter((a) => acertos >= acertosDoNivel(meta, a.nivel)).length;
  return Math.max(alcancados, doBau ? 1 : 0);
}

// O próximo acabamento da carta e quantos acertos faltam; null quando já é Metálico.
export function proximoDaCarta(meta, acertos = 0, doBau = false) {
  const prox = ACABAMENTOS[nivelDaCarta(meta, acertos, doBau)];
  return prox ? { ...prox, faltam: acertosDoNivel(meta, prox.nivel) - acertos } : null;
}

// Acabamento que aparece: o escolhido pelo aluno, se já foi ganho; senão, o maior que ele tem. null = não ganhou.
export function acabamentoAtual(nivel, escolhido) {
  const e = ACABAMENTOS.find((a) => a.id === escolhido);
  if (e && e.nivel <= nivel) return e.id;
  return ACABAMENTOS[nivel - 1]?.id ?? null;
}

// Escolhas guardadas (ou vindas de um arquivo): só entram acabamentos que existem.
export const normalizarEscolhas = (escolhas) => Object.fromEntries(
  Object.entries(escolhas && typeof escolhas === 'object' ? escolhas : {}).filter(([, id]) => ACABAMENTOS.some((a) => a.id === id)));
