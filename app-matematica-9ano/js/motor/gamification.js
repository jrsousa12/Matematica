// XP, moedas, niveis e os 15 badges (P5e: constância de 60 dias e superação). Funcoes puras, sem acesso ao banco.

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

// 15 níveis para o ano letivo inteiro (25/12/2026).
export const CURVA_NIVEIS = [0, 150, 400, 750, 1200, 1800, 2600, 3600, 4800, 6200, 7900, 9900, 12300, 15200, 18700];

// descricao = depois de ganhar; como = o que falta fazer.
export const BADGES = [
  { id: 'primeiro_passo', titulo: 'Primeiro passo', descricao: 'Concluiu a primeira missão.',
    como: 'Conclua a primeira missão.' },
  { id: 'streak_3', titulo: 'Sequência de 3', descricao: '3 dias seguidos de missão.',
    como: 'Faça a missão 3 dias seguidos.' },
  { id: 'streak_7', titulo: 'Sequência de 7', descricao: '7 dias seguidos de missão.',
    como: 'Faça a missão 7 dias seguidos.' },
  { id: 'streak_14', titulo: 'Sequência de 14', descricao: '14 dias seguidos de missão.',
    como: 'Faça a missão 14 dias seguidos.' },
  { id: 'streak_30', titulo: 'Sequência de 30', descricao: '30 dias seguidos de missão.',
    como: 'Faça a missão 30 dias seguidos.' },
  { id: 'streak_60', titulo: 'Sequência de 60', descricao: '60 dias seguidos de missão.',
    como: 'Faça a missão 60 dias seguidos.' },
  { id: 'medalha_bronze', titulo: 'Medalha de bronze', descricao: '60% nas últimas 10 de uma habilidade.',
    como: 'Acerte 60% nas últimas 10 questões de uma habilidade.' },
  { id: 'medalha_prata', titulo: 'Medalha de prata', descricao: 'Dominou uma habilidade (80% com 20 questões).',
    como: 'Domine uma habilidade: 80% de acerto com 20 questões.' },
  { id: 'medalha_ouro', titulo: 'Medalha de ouro', descricao: 'Manteve o domínio depois da revisão de 21 dias.',
    como: 'Mantenha o domínio depois da revisão de 21 dias.' },
  { id: 'dominadas_3', titulo: '3 habilidades', descricao: 'Dominou 3 habilidades.',
    como: 'Domine 3 habilidades.' },
  { id: 'dominadas_5', titulo: '5 habilidades', descricao: 'Dominou 5 habilidades.',
    como: 'Domine 5 habilidades.' },
  { id: 'pratica_perfeita', titulo: 'Prática perfeita', descricao: '100% de acerto em uma prática.',
    como: 'Acerte tudo em uma prática.' },
  { id: 'sequencia_10', titulo: '10 em sequência', descricao: '10 acertos seguidos.',
    como: 'Acerte 10 questões seguidas.' },
  { id: 'virou_o_jogo', titulo: 'Virou o jogo', descricao: 'Acertou uma questão que já tinha errado 2 vezes.',
    como: 'Acerte uma questão que você já errou 2 vezes.' },
  { id: 'caderno_limpo', titulo: 'Caderno limpo', descricao: 'Esvaziou o caderno de erros.',
    como: 'Esvazie o caderno de erros, depois de ter errado 3 questões ou mais.' }
];

// Grupos do Perfil (P5e): constância, superação e as de habilidades/prática.
export const GRUPOS_BADGES = [
  { id: 'constancia', titulo: 'Constância', legenda: 'dias seguidos de missão', ids: ['streak_3', 'streak_7', 'streak_14', 'streak_30', 'streak_60'] },
  { id: 'superacao', titulo: 'Superação', legenda: 'voltar ao que errou', ids: ['virou_o_jogo', 'caderno_limpo'] },
  { id: 'habilidades', titulo: 'Habilidades e prática', legenda: 'as outras conquistas',
    ids: ['primeiro_passo', 'medalha_bronze', 'medalha_prata', 'medalha_ouro', 'dominadas_3', 'dominadas_5', 'pratica_perfeita', 'sequencia_10'] }
];

export const DIAS_CONSTANCIA = [3, 7, 14, 30, 60];
export const ERROS_PARA_CADERNO_LIMPO = 3;
export const ERROS_PARA_VIRAR_O_JOGO = 2;

// Quantas questões erradas (distintas) já aparecem nas respostas, fora da diagnóstica e do chefão.
export function questoesJaErradas(respostas) {
  return new Set(respostas.filter((r) => r.correta === false && r.origem !== 'diagnostica' && r.origem !== 'chefao')
    .map((r) => r.questao_id)).size;
}

// Respostas certas da sessão em questões que já tinham pelo menos 2 erros antes dela (P5e, "Virou o jogo").
export function viradasDaSessao(respostas, sessaoId) {
  const errosAntes = new Map();
  for (const r of respostas) {
    if (r.correta === false && r.sessao_id !== sessaoId) errosAntes.set(r.questao_id, (errosAntes.get(r.questao_id) || 0) + 1);
  }
  return respostas.filter((r) => r.sessao_id === sessaoId && r.correta === true
    && (errosAntes.get(r.questao_id) || 0) >= ERROS_PARA_VIRAR_O_JOGO).length;
}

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
// contexto: { progresso, missaoConcluida, acertosSessao, totalSessao, dominio, superacao } (dominio: lista por habilidade)
export function avaliarBadges(contexto, jaConquistadas) {
  const ja = new Set(jaConquistadas);
  const novas = [];
  const add = (id) => { if (!ja.has(id)) { novas.push(id); ja.add(id); } };
  const { progresso, missaoConcluida, acertosSessao = 0, totalSessao = 0, dominio = [], superacao = null } = contexto;

  if (missaoConcluida) add('primeiro_passo');
  DIAS_CONSTANCIA.forEach((n) => { if (progresso.streak_atual >= n) add(`streak_${n}`); });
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
  // superacao (P5e): só vem preenchida ao concluir uma sessão { viradas, cadernoVazio, errosJaFeitos }
  if (superacao?.viradas > 0) add('virou_o_jogo');
  if (superacao?.cadernoVazio && superacao.errosJaFeitos >= ERROS_PARA_CADERNO_LIMPO) add('caderno_limpo');
  return novas;
}

export function registrosBadges(ids, quando) {
  return ids.map((id) => ({ id, conquistada: true, conquistada_em: quando }));
}

export function infoBadge(id) {
  return BADGES.find((b) => b.id === id);
}
