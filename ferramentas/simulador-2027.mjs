// Simula um aluno fictício no ano por habilidades e devolve um arquivo no schema 2.0 (Fase 2, parte 2d).
// Usa as regras reais do app (streak, XP, badges), o montador do app (js/export/montador-2.js) e a mesma conta de
// domínio do conversor do painel. A letra escolhida segue os pesos de distratores de distratores.mjs.

import { registrarMissao, avaliarDiasPerdidos } from '../app-matematica-9ano/js/motor/streak.js';
import * as gami from '../app-matematica-9ano/js/motor/gamification.js';
import { montarSnapshot2, resumirRespostas } from '../app-matematica-9ano/js/export/montador-2.js';
import { somarDias, diferencaDias, parseDia, isoLocal } from '../app-matematica-9ano/js/util/datas.js';
import { dominioPorHabilidade } from '../painel-professor-9ano/js/import/conversor-1-para-2.js';
import { criarRng } from './simulador.mjs';
import { treinoFicticio } from './simulador-contas.mjs';
import { escolherResposta } from './distratores.mjs';
// Visual do app (parte D do V6): pelo RA, sem gastar sorteio, para não mudar o resto dos alunos fictícios.
const VISUAIS_FICTICIOS = ['ceu', 'ceu', 'ceu', 'arquipelago'];

const sortear = (rng, lista) => lista[Math.floor(rng() * lista.length)];
const AJUSTE = { facil: 0.12, media: 0, dificil: -0.18 };
export const DIAS_BIMESTRE = 70; // até o calendário escolar 2027 chegar: 4 bimestres de 10 semanas

function horario(dia, rng) {
  const d = parseDia(dia);
  d.setHours(17 + Math.floor(rng() * 5), Math.floor(rng() * 60), Math.floor(rng() * 60));
  return d;
}

// Ordem das habilidades no piloto: a do bloco antigo mais cedo em que cada uma aparece.
export function ordemHabilidades(questoes) {
  const primeiro = new Map();
  for (const q of questoes) {
    const m = /^b(\d+)_q/.exec(q.id);
    const bloco = m ? Number(m[1]) : 99;
    primeiro.set(q.habilidade, Math.min(primeiro.get(q.habilidade) ?? 99, bloco));
  }
  return [...primeiro].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0])).map(([h]) => h);
}

// 5 questões: só da habilidade atual no começo; depois, 3 atuais e 2 de revisão das anteriores.
function escolherQuestoes(porHab, liberadas, primeiraVez, rng) {
  const atual = liberadas.at(-1);
  const anteriores = liberadas.slice(0, -1);
  const fontes = primeiraVez || !anteriores.length ? [atual, atual, atual, atual, atual]
    : [atual, sortear(rng, anteriores), atual, sortear(rng, anteriores), atual];
  const usadas = new Set();
  return fontes.map((h) => {
    let lista = porHab[h].filter((q) => !usadas.has(q.id));
    if (!lista.length) lista = liberadas.flatMap((x) => porHab[x]).filter((q) => !usadas.has(q.id));
    const q = sortear(rng, lista);
    usadas.add(q.id);
    return { q, origem: q.habilidade === atual ? 'missao' : 'revisao' };
  });
}

// Erros ainda não corrigidos (a última resposta da questão foi errada) entram na fila de revisão.
function filaRevisao(respostas) {
  const ultima = new Map();
  respostas.forEach((r) => ultima.set(r.questao_id, r));
  return [...ultima.values()].filter((r) => !r.correta).slice(-10).map((r) => ({
    tipo_item: 'questao', item: r.questao_id, habilidade: r.habilidade, etapa: 1,
    proxima: somarDias(r.respondida_em.slice(0, 10), 1), tentativas: 0
  }));
}

// perfil: { nome, ra, chanceDia, acerto, diasSemExportar }; questoes: as de conteudo-2027 (prática e ativas).
export function simularAluno2({ perfil, inicio, fim, questoes, turma, versoes, rng }) {
  const habilidades = ordemHabilidades(questoes);
  const porHab = Object.fromEntries(habilidades.map((h) => [h, questoes.filter((q) => q.habilidade === h)]));
  const diaExport = somarDias(fim, -(perfil.diasSemExportar || 0));
  const rngLetra = criarRng(Number(perfil.ra) || 1);

  let p = { xp_total: 0, nivel: 1, moedas: 0, streak_atual: 0, streak_recorde: 0, ultima_missao_data: null,
    freezes_usados_semana: 0, semana_ref: null, dias_congelados: [], sequencia_acertos: 0 };
  const sessoes = [];
  let respostas = [];
  const badges = [];
  let nSessao = 0;
  let liberadas = [];

  for (let dia = inicio; dia <= diaExport; dia = somarDias(dia, 1)) {
    const semana = Math.floor(diferencaDias(inicio, dia) / 7);
    liberadas = habilidades.slice(0, Math.min(habilidades.length, semana + 1));
    p = avaliarDiasPerdidos(p, dia).progresso;
    if (rng() >= perfil.chanceDia) continue;

    const atual = liberadas.at(-1);
    const lista = escolherQuestoes(porHab, liberadas, !respostas.some((r) => r.habilidade === atual), rng);
    const quando = horario(dia, rng);
    const sessaoId = `s_${perfil.ra}_${++nSessao}`;
    let acertos = 0;
    let xpSessao = 0;
    lista.forEach(({ q, origem }, i) => {
      const correta = rng() < perfil.acerto + (AJUSTE[q.dificuldade] || 0);
      if (correta) acertos += 1;
      const xp = gami.xpPorResposta(correta);
      xpSessao += xp;
      p = gami.atualizarSequencia(gami.aplicarGanhos(p, xp, gami.moedasPorResposta(correta)), correta);
      respostas.push({
        id: `r_${sessaoId}_${i + 1}`, sessao_id: sessaoId, questao_id: q.id, habilidade: q.habilidade, tipo: q.tipo,
        origem, resposta: escolherResposta(q, correta, rngLetra), correta,
        tempo_seg: 15 + Math.floor(rng() * 90), respondida_em: isoLocal(new Date(quando.getTime() + i * 60000))
      });
    });
    const reg = registrarMissao(p, dia);
    p = reg.progresso;
    const extra = gami.XP.missao + (reg.primeiraDoDia ? gami.bonusStreak(p.streak_atual) : 0);
    p = gami.aplicarGanhos(p, extra, gami.MOEDAS.missao);
    xpSessao += extra;
    const fimSessao = isoLocal(new Date(quando.getTime() + 5 * 60000));
    sessoes.push({
      id: sessaoId, data: fimSessao, tipo: 'missao', content_version: versoes.conteudo,
      habilidades: [...new Set(lista.map(({ q }) => q.habilidade))], questoes_ids: lista.map(({ q }) => q.id),
      xp_ganho: xpSessao, acertos, total: lista.length
    });
    const novas = gami.avaliarBadges({ progresso: p, missaoConcluida: true, acertosSessao: acertos, totalSessao: 5 },
      badges.map((b) => b.id));
    badges.push(...gami.registrosBadges(novas, fimSessao));
  }

  // Domínio e revisão contam o ano todo; depois, os bimestres encerrados viram resumo por questão.
  const dominio = dominioPorHabilidade(respostas);
  const revisao = filaRevisao(respostas);
  let resumo = [];
  for (let b = 1; diferencaDias(inicio, diaExport) >= b * DIAS_BIMESTRE; b++) {
    const fimB = somarDias(inicio, b * DIAS_BIMESTRE);
    resumo = resumirRespostas(respostas.filter((r) => r.respondida_em.slice(0, 10) < fimB), b, resumo);
    respostas = respostas.filter((r) => r.respondida_em.slice(0, 10) >= fimB);
  }

  const momento = parseDia(diaExport);
  momento.setHours(21, Math.floor(rng() * 60), 0); // exporta depois das missões do dia
  const semanas = Math.max(1, Math.floor(diferencaDias(inicio, diaExport) / 7));
  return montarSnapshot2({
    quando: isoLocal(momento),
    meta: { app_version: versoes.app, content_version: versoes.conteudo },
    perfil: { nome: perfil.nome, ra: perfil.ra, turma_codigo: turma, criado_em: isoLocal(horario(inicio, rngLetra)) },
    progresso: { ...p, habilidade_atual: liberadas.at(-1) ?? null },
    liberacao: {
      origem: 'calendario', calendario_versao: inicio, codigos: [],
      habilidades: liberadas.map((h, i) => ({ habilidade: h, desde: somarDias(inicio, 7 * i) }))
    },
    preferencias: { leitura_voz: rngLetra() < 0.15, letra_grande: rngLetra() < 0.1, visual: VISUAIS_FICTICIOS[(Number(perfil.ra) || 0) % 4] },
    sessoes, respostas, resumo, dominio, revisao, badges,
    contas: treinoFicticio({ ra: perfil.ra, acerto: perfil.acerto, inicio, fim: diaExport }),
    log: { total_exportacoes: semanas - 1 }
  });
}
