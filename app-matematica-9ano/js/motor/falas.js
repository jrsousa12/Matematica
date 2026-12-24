// Falas do astronauta (P4a): qual pose e qual frase em cada momento. Função pura, sem tela.
// Os textos ficam em js/data/falas.json (revisados pelo professor); aqui só a regra de escolha.
// A frase muda a cada dia (nunca a mesma em dois dias seguidos) e, na correção, a cada questão.

import { numeroDoDia } from '../util/datas.js';
import { mostrarContagem, faseDaProva } from './prova.js';

export const POSES = ['neutro', 'feliz', 'comemorando', 'consolando', 'pensando', 'acenando', 'flutuando', 'par',
  'apontando', 'dica', 'duvida', 'caminhando', 'pulando', 'relogio', 'surpreso', 'vitoria'];
export const TOUR_POSES = ['acenando', 'pensando', 'comemorando'];
export const MOMENTOS = ['inicio_sessao_aberta', 'inicio_sem_liberacao', 'inicio_sem_questoes', 'inicio_missao_feita',
  'inicio_sequencia', 'inicio_prova_perto', 'inicio_missao_pendente', 'acerto', 'erro',
  'resultado_otimo', 'resultado_medio', 'resultado_baixo', 'cadastro',
  'par_inicio_pendente', 'par_inicio_feita', 'par_resultado_otimo', 'missoes_inicio', 'missoes_meio'];
const UMA_FRASE = ['cadastro', 'missoes_inicio', 'missoes_meio']; // momentos com frase fixa
const MARCAS = ['dias'];
export const LIMITE_FRASE = 70;

export function periodo(hora) {
  if (hora < 5) return 'Boa noite';
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

export const primeiroNome = (nome) => String(nome || '').trim().split(/\s+/)[0] || '';

export function escolher(frases, dia, vez = 0) {
  return frases[(numeroDoDia(dia) + vez) % frases.length];
}

const preencher = (frase, dados) => frase.replace(/\{(\w+)\}/g, (_, k) => String(dados[k] ?? ''));

// Fala de um momento: { pose, texto }. Momento desconhecido é defeito do app.
export function falaDe(textos, momento, { dia, vez = 0, dados = {} } = {}) {
  const m = textos.momentos[momento];
  if (!m) throw new Error(`Fala sem momento: ${momento}`);
  const poses = [m.pose].flat(); // uma pose, ou uma lista que alterna junto com a questão
  return { pose: poses[vez % poses.length], texto: preencher(escolher(m.frases, dia, vez), dados) };
}

// r: o resumo da Início (resumoHome). Mesma ordem da antiga saudação da P3a, mais a prova perto.
export function momentoDaInicio(r) {
  const s = r.sessaoEmAndamento;
  if (s && s.tipo !== 'desafio') return 'inicio_sessao_aberta';
  if (r.semLiberacao) return 'inicio_sem_liberacao';
  if (!r.podeMissao) return 'inicio_sem_questoes';
  if (mostrarContagem(r.prova) && faseDaProva(r.prova.faltam) !== 'contagem') return 'inicio_prova_perto';
  if (r.sessoesHoje > 0) return 'inicio_missao_feita';
  if (r.streak === 'pendente_hoje' && r.progresso?.streak_atual > 1) return 'inicio_sequencia';
  return 'inicio_missao_pendente';
}

// Com o par ativo (P6e), a missão pendente e a missão feita ganham frases da dupla; os outros momentos seguem como eram.
const MOMENTO_DO_PAR = { inicio_missao_pendente: 'par_inicio_pendente', inicio_missao_feita: 'par_inicio_feita' };

export function falaDaInicio(textos, r, { dia, hora, nome, par = false }) {
  const base = momentoDaInicio(r);
  const momento = par && MOMENTO_DO_PAR[base] ? MOMENTO_DO_PAR[base] : base;
  const fala = falaDe(textos, momento, { dia, dados: { dias: r.progresso?.streak_atual } });
  const quem = primeiroNome(nome);
  return { ...fala, titulo: quem ? `${periodo(hora)}, ${quem}!` : `${periodo(hora)}!` };
}

// Correção: nunca no simulado (que é silencioso). vez = número da questão, para variar a frase.
export function falaDaCorrecao(textos, acertou, { dia, vez = 0, simulado = false }) {
  if (simulado) return null;
  return falaDe(textos, acertou ? 'acerto' : 'erro', { dia, vez });
}

// 6 ou mais de 8 é ótimo, 3 a 5 é médio, abaixo de 3 é baixo (proporção, vale para outros totais).
export function faixaDoResultado(acertos, total) {
  if (!total) return 'baixo';
  const p = acertos / total;
  if (p >= 0.75) return 'otimo';
  if (p >= 0.375) return 'medio';
  return 'baixo';
}

export function falaDoResultado(textos, acertos, total, { dia, par = false }) {
  const faixa = faixaDoResultado(acertos, total);
  return falaDe(textos, par && faixa === 'otimo' ? 'par_resultado_otimo' : `resultado_${faixa}`, { dia });
}

// Folha das missões de hoje (p = progresso()): nenhuma feita, no meio, ou null quando todas já foram.
export function falaDasMissoes(textos, p, { dia }) {
  if (p.todas) return null;
  return falaDe(textos, p.cumpridas ? 'missoes_meio' : 'missoes_inicio', { dia });
}

// Confere o arquivo de falas: todo momento existe, pose conhecida, 3 a 5 frases (o cadastro tem 1),
// frase curta, sem repetida e só com marcas conhecidas. Devolve a lista de problemas (vazia = certo).
export function conferirFalas(textos) {
  const problemas = [];
  const momentos = textos?.momentos || {};
  for (const id of MOMENTOS) if (!momentos[id]) problemas.push(`${id}: falta o momento`);
  for (const [id, m] of Object.entries(momentos)) {
    if (!MOMENTOS.includes(id)) problemas.push(`${id}: momento desconhecido`);
    for (const pose of [m.pose].flat()) if (!POSES.includes(pose)) problemas.push(`${id}: pose desconhecida "${pose}"`);
    const frases = Array.isArray(m.frases) ? m.frases : [];
    const minimo = UMA_FRASE.includes(id) ? 1 : 3;
    if (frases.length < minimo || frases.length > 5) problemas.push(`${id}: ${frases.length} frases (de ${minimo} a 5)`);
    if (new Set(frases).size !== frases.length) problemas.push(`${id}: frase repetida`);
    for (const f of frases) {
      if (f.length > LIMITE_FRASE) problemas.push(`${id}: frase longa (${f.length}): ${f}`);
      for (const [, k] of f.matchAll(/\{(\w+)\}/g)) if (!MARCAS.includes(k)) problemas.push(`${id}: marca desconhecida {${k}}`);
    }
  }
  return problemas;
}
