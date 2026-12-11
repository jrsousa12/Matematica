// XP, moedas, niveis e os 12 badges. Funcoes puras, sem acesso ao banco.

export const XP = {
  acerto: 10,
  erro: 2,
  missao: 20,
  desafio: 15,
  habilidade: 100,     // ao dominar uma habilidade
  diagnostica: 30,     // ao concluir a diagnóstica (as respostas dela não dão XP)
  simulado: 20         // ao concluir um simulado (mini ou por código); não vale o streak
};

export const MOEDAS = {
  acerto: 5,
  missao: 20,
  habilidade: 50,
  diagnostica: 15,
  simulado: 10
};

export const CURVA_NIVEIS = [0, 100, 250, 500, 850, 1300, 1900, 2600, 3500, 4500];

export const BADGES = [
  { id: 'primeiro_passo', titulo: 'Primeiro passo', descricao: 'Concluiu a primeira missão.' },
  { id: 'streak_3', titulo: 'Sequência de 3', descricao: '3 dias seguidos de missão.' },
  { id: 'streak_7', titulo: 'Sequência de 7', descricao: '7 dias seguidos de missão.' },
  { id: 'streak_14', titulo: 'Sequência de 14', descricao: '14 dias seguidos de missão.' },
  { id: 'streak_30', titulo: 'Sequência de 30', descricao: '30 dias seguidos de missão.' },
  { id: 'medalha_bronze', titulo: 'Medalha de bronze', descricao: '60% nas últimas 10 de uma habilidade.' },
  { id: 'medalha_prata', titulo: 'Medalha de prata', descricao: 'Dominou uma habilidade (80% com 20 questões).' },
  { id: 'medalha_ouro', titulo: 'Medalha de ouro', descricao: 'Manteve o domínio depois da revisão de 21 dias.' },
  { id: 'dominadas_3', titulo: '3 habilidades', descricao: 'Dominou 3 habilidades.' },
  { id: 'dominadas_5', titulo: '5 habilidades', descricao: 'Dominou 5 habilidades.' },
  { id: 'pratica_perfeita', titulo: 'Prática perfeita', descricao: '100% de acerto em uma prática.' },
  { id: 'sequencia_10', titulo: '10 em sequência', descricao: '10 acertos seguidos.' }
];

export function bonusStreak(streakAtual) {
  return Math.min(streakAtual * 5, 50);
}

export function nivelPorXp(xp) {
  let nivel = 1;
  CURVA_NIVEIS.forEach((minimo, i) => {
    if (xp >= minimo) nivel = i + 1;
  });
  return nivel;
}

// Progresso dentro do nivel atual, para a barra de XP.
export function progressoNivel(xp) {
  const nivel = nivelPorXp(xp);
  const inicio = CURVA_NIVEIS[nivel - 1];
  const fim = CURVA_NIVEIS[nivel] ?? null;
  if (fim === null) return { nivel, inicio, fim: inicio, percentual: 100, faltam: 0 };
  const percentual = Math.round(((xp - inicio) / (fim - inicio)) * 100);
  return { nivel, inicio, fim, percentual, faltam: fim - xp };
}

export function xpPorResposta(correta) {
  return correta ? XP.acerto : XP.erro;
}

export function moedasPorResposta(correta) {
  return correta ? MOEDAS.acerto : 0;
}

// Aplica ganhos ao progresso e recalcula o nivel.
export function aplicarGanhos(progresso, xp, moedas) {
  const p = { ...progresso };
  p.xp_total = (p.xp_total || 0) + xp;
  p.moedas = (p.moedas || 0) + moedas;
  p.nivel = nivelPorXp(p.xp_total);
  return p;
}

// Atualiza o contador de acertos seguidos.
export function atualizarSequencia(progresso, correta) {
  return { ...progresso, sequencia_acertos: correta ? (progresso.sequencia_acertos || 0) + 1 : 0 };
}

// Devolve os ids de badges que devem ser conquistados agora (e ainda nao foram).
// contexto: { progresso, missaoConcluida, acertosSessao, totalSessao, dominio } (dominio: lista por habilidade)
export function avaliarBadges(contexto, jaConquistadas) {
  const ja = new Set(jaConquistadas);
  const novas = [];
  const add = (id) => { if (!ja.has(id)) { novas.push(id); ja.add(id); } };
  const { progresso, missaoConcluida, acertosSessao = 0, totalSessao = 0, dominio = [] } = contexto;

  if (missaoConcluida) add('primeiro_passo');
  [3, 7, 14, 30].forEach((n) => { if (progresso.streak_atual >= n) add(`streak_${n}`); });
  const nivelMedalha = { bronze: 1, prata: 2, ouro: 3 };
  const medalhas = dominio.map((d) => nivelMedalha[d.medalha] || 0);
  if (medalhas.some((m) => m >= 1)) add('medalha_bronze');
  if (medalhas.some((m) => m >= 2)) add('medalha_prata');
  if (medalhas.some((m) => m >= 3)) add('medalha_ouro');
  const dominadas = medalhas.filter((m) => m >= 2).length;
  if (dominadas >= 3) add('dominadas_3');
  if (dominadas >= 5) add('dominadas_5');
  if (missaoConcluida && totalSessao >= 3 && acertosSessao === totalSessao) add('pratica_perfeita');
  if ((progresso.sequencia_acertos || 0) >= 10) add('sequencia_10');
  return novas;
}

export function registrosBadges(ids, quando) {
  return ids.map((id) => ({ id, conquistada: true, conquistada_em: quando }));
}

export function infoBadge(id) {
  return BADGES.find((b) => b.id === id);
}
