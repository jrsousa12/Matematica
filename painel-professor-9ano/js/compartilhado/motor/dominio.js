// Domínio por habilidade e medalhas (Fase 3, parte 3b). Funções puras, sem banco.
// Regras (planejamento-2027.md, seção 2): domínio = acerto nas últimas 10 respostas da habilidade.
// Abaixo de 50%: reforço. De 50% a 79%: prática. 80% ou mais com 20 respondidas: dominada (medalha prata).
// Bronze: 60% nas últimas 10. Ouro: 80% mantido depois da revisão de 21 dias. Verdadeiro ou falso vale meia questão.

export const PESO = { multipla_escolha: 1, numerica: 1, verdadeiro_falso: 0.5 };
export const ULTIMAS = 10;          // quantas respostas recentes contam
export const MIN_SITUACAO = 5;      // antes disso a situação vem da diagnóstica (ou é prática)
export const LIMITE_REFORCO = 50;
export const LIMITE_BRONZE = 60;
export const LIMITE_DOMINADA = 80;
export const TOTAL_DOMINADA = 20;   // respondidas (ponderadas) para poder dominar
export const ORDEM_MEDALHA = [null, 'bronze', 'prata', 'ouro'];

export const pesoDoTipo = (tipo) => PESO[tipo] ?? 1;

export function dominioVazio(habilidade) {
  return {
    habilidade, ultimas: [], total: 0, acertos_total: 0, situacao: 'pratica',
    medalha: null, medalha_em: null, inicio: null, ultima_atualizacao: null
  };
}

// Percentual (0 a 100, inteiro) de acerto ponderado nas últimas respostas; null sem respostas.
export function percentualRecente(ultimas) {
  const soma = ultimas.reduce((t, u) => t + u.peso, 0);
  if (!soma) return null;
  const certo = ultimas.reduce((t, u) => t + (u.correta ? u.peso : 0), 0);
  return Math.round((certo / soma) * 100);
}

export function situacaoDe(reg) {
  const n = reg.ultimas.length;
  if (n < MIN_SITUACAO) return reg.inicio === 'reforco' ? 'reforco' : 'pratica';
  const pct = percentualRecente(reg.ultimas);
  if (pct < LIMITE_REFORCO) return 'reforco';
  if (pct >= LIMITE_DOMINADA && reg.total >= TOTAL_DOMINADA) return 'dominada';
  return 'pratica';
}

const maiorMedalha = (a, b) => (ORDEM_MEDALHA.indexOf(a) >= ORDEM_MEDALHA.indexOf(b) ? a : b);

// Medalha que o registro merece agora (a medalha já ganha nunca é perdida: quem chama usa maiorMedalha).
function medalhaMerecida(reg, ouroAgora) {
  const pct = percentualRecente(reg.ultimas);
  if (reg.situacao === 'dominada') return ouroAgora && pct >= LIMITE_DOMINADA ? 'ouro' : 'prata';
  if (reg.ultimas.length >= ULTIMAS && pct >= LIMITE_BRONZE) return 'bronze';
  return null;
}

// Registra uma resposta. resposta: { questao_id, tipo, correta }.
// opcoes.revisao21: true quando a resposta é a da revisão de 21 dias desta habilidade (pode dar o ouro).
// Devolve { dominio, anterior: { situacao, medalha }, dominouAgora, medalhaNova }.
export function registrarResposta(reg, habilidade, resposta, quando, opcoes = {}) {
  const base = reg ? { ...reg, ultimas: [...reg.ultimas] } : dominioVazio(habilidade);
  const anterior = { situacao: base.situacao, medalha: base.medalha };
  const peso = pesoDoTipo(resposta.tipo);
  base.ultimas.push({ questao_id: resposta.questao_id, correta: Boolean(resposta.correta), peso });
  if (base.ultimas.length > ULTIMAS) base.ultimas.shift();
  base.total += peso;
  if (resposta.correta) base.acertos_total += peso;
  base.situacao = situacaoDe(base);
  const merecida = medalhaMerecida(base, Boolean(opcoes.revisao21) && resposta.correta);
  const nova = maiorMedalha(base.medalha, merecida);
  const medalhaNova = nova !== base.medalha ? nova : null;
  base.medalha = nova;
  if (medalhaNova) base.medalha_em = quando;
  base.ultima_atualizacao = quando;
  return {
    dominio: base, anterior, medalhaNova,
    dominouAgora: base.situacao === 'dominada' && anterior.situacao !== 'dominada'
  };
}

// Diagnóstica: com 0 acertos a habilidade começa em reforço; com todos, adiantada; no meio, prática.
// Só vale enquanto o aluno tem menos de 5 respostas de prática (depois, as últimas 10 mandam).
export function definirInicio(reg, habilidade, acertos, total) {
  const base = reg ? { ...reg } : dominioVazio(habilidade);
  if (!total) return base;
  base.inicio = acertos === 0 ? 'reforco' : acertos === total ? 'adiantado' : 'pratica';
  base.situacao = situacaoDe(base);
  return base;
}

// Reconstrói os domínios a partir de respostas antigas (celular que já tinha dados de 2026).
// respostas: [{ questao_id, habilidade, correta, respondida_em }]; tipoDe(questao_id) -> tipo da questão.
export function dominioDeRespostas(respostas, tipoDe) {
  const mapa = new Map();
  const ordenadas = [...respostas].filter((r) => r.habilidade && r.origem !== 'diagnostica')
    .sort((a, b) => String(a.respondida_em).localeCompare(String(b.respondida_em)));
  for (const r of ordenadas) {
    const resposta = { questao_id: r.questao_id, tipo: r.tipo || tipoDe(r.questao_id), correta: r.correta };
    mapa.set(r.habilidade, registrarResposta(mapa.get(r.habilidade), r.habilidade, resposta, r.respondida_em).dominio);
  }
  return [...mapa.values()];
}
