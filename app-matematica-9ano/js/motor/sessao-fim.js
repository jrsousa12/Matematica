// Fim das sessões e rotina diária (Fase 3): streak, bônus, diagnóstica, medalhas e conquistas.

import { TUDO_LIBERADO } from '../util/ambiente.js';
import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { hoje, isoLocal } from '../util/datas.js';
import { avaliarDiasPerdidos, registrarMissao } from './streak.js';
import { definirInicio } from './dominio.js';
import { resultadoDiagnostica } from './missao.js';
import { resumoSimulado } from './simulado.js';
import { habilidadeAtual } from './liberacao.js';
import * as gami from './gamification.js';
import { normalizarLoja, gastar } from './loja.js';
import { novoRecorde } from './relampago.js';
import { avaliarChefao } from './chefao.js';
import { MOEDAS_EXTRA } from './recomposicao.js';
import { contarMissao } from '../db/missoes-repo.js';
import { conferirConquistas } from '../db/conquistas-repo.js';
import { contarRodada } from './selos.js';
import { fecharTentativa } from './sessao-desafio.js';

// Proteções da sequência compradas na Loja (V6.7): gasta as usadas e registra o evento.
async function gastarProtecoes(loja, usadas) {
  if (!usadas) return;
  await repo.definirConfig('loja', gastar(loja, 'protecoes', usadas));
  await repo.registrarEvento('protecao_usada', { dias: usadas });
}

async function badgesNovas(contexto) {
  const ja = (await repo.listarBadges()).filter((b) => b.conquistada).map((b) => b.id);
  return gami.avaliarBadges(contexto, ja);
}

// Executada ao abrir o app: consome o freeze de dias perdidos e confere a habilidade atual.
export async function rotinaDiaria() {
  const dia = hoje();
  const estado = await hab.carregarEstado();
  const freezeAtivo = await repo.obterConfig('freeze_automatico');
  const loja = normalizarLoja(await repo.obterConfig('loja'));
  const av = avaliarDiasPerdidos(estado.progresso, dia, freezeAtivo, loja.protecoes, estado.calendario?.pausas);
  await gastarProtecoes(loja, av.protecoesUsadas);
  if (av.freezesConsumidos) await repo.registrarEvento('freeze_consumido', { dias: av.freezesConsumidos });
  if (av.quebrou) await repo.registrarEvento('streak_quebrado', { data: dia });
  const comQuestao = new Set(estado.questoes.filter((q) => q.uso !== 'diagnostica').map((q) => q.habilidade));
  const atual = habilidadeAtual({ liberadas: estado.liberadas, dominio: estado.dominio, comQuestao });
  const progresso = { ...av.progresso, habilidade_atual: atual };
  const novas = await badgesNovas({ progresso, dominio: estado.dominio });
  await repo.mudarProgresso(estado.progresso, progresso);
  await repo.salvarBadges(gami.registrosBadges(novas, isoLocal()));
  return { freezes: av.freezesConsumidos, quebrou: av.quebrou, badges: [...novas, ...await conferirConquistas()] };
}

// Conclui a sessão: missão (streak e bônus), diagnóstica (ponto de partida), simulado (bônus), conquistas e registro.
export async function concluirSessao(sessao) {
  const dia = hoje();
  const quando = isoLocal();
  const estado = await hab.carregarEstado();
  const nivelAntes = estado.progresso.nivel;
  let progresso = estado.progresso;
  const acertos = sessao.itens.filter((i) => i.correta).length;
  const total = sessao.itens.length;
  const missao = sessao.tipo === 'missao' && total > 0;
  const diag = sessao.tipo === 'diagnostica';
  const simulado = ['mini_simulado', 'simulado_codigo'].includes(sessao.tipo) && total > 0;
  const ehDesafioBim = sessao.tipo === 'desafio_bimestre' && total > 0; // P6d: sem XP e sem moedas
  let xpExtra = 0;
  let moedasExtra = 0;
  let primeiraDoDia = false;
  let dominios = estado.dominio;
  const config = {};
  let diagnostica = null;

  if (missao) {
    const loja = normalizarLoja(await repo.obterConfig('loja'));
    const r = registrarMissao(progresso, dia, await repo.obterConfig('freeze_automatico'), loja.protecoes, estado.calendario?.pausas);
    await gastarProtecoes(loja, r.protecoesUsadas);
    progresso = r.progresso;
    primeiraDoDia = r.primeiraDoDia;
    xpExtra += gami.XP.missao + (primeiraDoDia ? gami.bonusStreak(progresso.streak_atual) : 0);
    moedasExtra += gami.MOEDAS.missao;
  }
  if (diag && total > 0) {
    diagnostica = resultadoDiagnostica(sessao.itens).map((x) => {
      const reg = definirInicio(dominios.find((d) => d.habilidade === x.habilidade), x.habilidade, x.acertos, x.total);
      return { ...x, dominio: reg };
    });
    const feitas = { ...(await repo.obterConfig('diagnostica_feita')), [sessao.bimestre]: dia };
    config.diagnostica_feita = feitas;
    dominios = [...dominios.filter((d) => !diagnostica.some((x) => x.habilidade === d.habilidade)), ...diagnostica.map((x) => x.dominio)];
    xpExtra += gami.XP.diagnostica;
    moedasExtra += gami.MOEDAS.diagnostica;
  }
  if (simulado) { xpExtra += gami.XP.simulado; moedasExtra += gami.MOEDAS.simulado; } // não vale o streak
  if (sessao.tipo === 'ferias' && total > 0) xpExtra += gami.XP.missao * 2; // férias: não vale a sequência
  if (sessao.extra && total > 0 && (await repo.obterConfig('missao_extra'))?.dia !== dia) { // missão extra: paga 1 vez por dia
    moedasExtra += MOEDAS_EXTRA;
    config.missao_extra = { dia, habilidade: sessao.extra };
  }
  let chefao = null;
  if (sessao.tipo === 'chefao' && total > 0) {
    const av = avaliarChefao(acertos, total);
    const trofeus = { ...(await repo.obterConfig('trofeus_bimestre') || {}) };
    const jaTinha = !TUDO_LIBERADO && Boolean(trofeus[sessao.bimestre]); // no teste, o troféu sempre comemora de novo
    if (av.venceu && !jaTinha) { trofeus[sessao.bimestre] = dia; config.trofeus_bimestre = trofeus; }
    xpExtra += av.venceu ? 150 : 25;
    moedasExtra += av.venceu ? 50 : 10;
    chefao = { bimestre: sessao.bimestre, ...av, novoTrofeu: av.venceu && !jaTinha };
  }
  progresso = gami.aplicarGanhos(progresso, xpExtra, moedasExtra);

  let relampago = null;
  if (sessao.relampago) {
    const recorde = await repo.obterConfig('recorde_relampago');
    const novo = novoRecorde(acertos, recorde);
    if (novo) config.recorde_relampago = { acertos, data: dia };
    relampago = { acertos, recorde: novo ? acertos : (recorde?.acertos ?? 0), novoRecorde: novo };
  }
  const rodada = contarRodada(await repo.obterConfig('selos'), sessao, dia, estado.adaptada); // selos por área (24/12/2026)
  if (rodada.selos) config.selos = rodada.selos;
  const superacao = (diag || simulado || ehDesafioBim) ? null : { viradas: gami.viradasDaSessao(estado.respostas, sessao.id) };
  const novas = await badgesNovas({ progresso, missaoConcluida: missao, acertosSessao: acertos, totalSessao: total, dominio: dominios, superacao });
  const meta = await hab.obterMetaConteudo();
  const xpTotal = sessao.xp_ganho + xpExtra;
  const registro = {
    id: sessao.id, data: quando, tipo: sessao.tipo, content_version: meta.content_version,
    ...(sessao.codigo ? { codigo: sessao.codigo } : {}),
    habilidades: [...new Set(sessao.itens.map((i) => i.habilidade))],
    questoes_ids: sessao.itens.map((i) => i.questao_id), xp_ganho: xpTotal, acertos, total
  };
  await hab.gravarConclusaoHab({
    sessao: registro, progresso, badges: gami.registrosBadges(novas, quando),
    dominios: diagnostica ? diagnostica.map((x) => x.dominio) : [], config
  });
  await repo.registrarEvento('sessao_concluida', { id: sessao.id, tipo: sessao.tipo, acertos, total });
  if (missao) await contarMissao({ tipo: 'missao' }); // missões do dia (P5b)
  if (sessao.relampago && total > 0) await contarMissao({ tipo: 'relampago' });
  const badges = [...novas, ...await conferirConquistas()]; // as de contar, já com esta sessão gravada
  const desafio = ehDesafioBim ? await fecharTentativa(sessao, acertos, total) : null;

  const resumo = {
    tipo: sessao.tipo, acertos, total, xp: xpTotal, moedas: sessao.moedas_ganhas + moedasExtra,
    streak: progresso.streak_atual, primeiraDoDia, badges, subiuNivel: progresso.nivel > nivelAntes,
    nivel: progresso.nivel, dominadas: sessao.dominadas, medalhas: sessao.medalhas,
    itens: sessao.itens.map((i) => ({ habilidade: i.habilidade, origem: i.origem, correta: i.correta })),
    diagnostica: diagnostica ? diagnostica.map(({ habilidade, acertos: a, total: t, dominio }) =>
      ({ habilidade, acertos: a, total: t, inicio: dominio.inicio })) : null,
    refazer: !!sessao.refazer,
    repetida: !!sessao.repetida,
    extra: Boolean(sessao.extra),
    relampago,
    erradas: ['missao', 'treino', 'desafio', 'ferias', 'revisao'].includes(sessao.tipo)
      ? sessao.itens.filter((i) => !i.correta).map((i) => ({ questao_id: i.questao_id, habilidade: i.habilidade, nivel: i.nivel })) : [],
    codigo: sessao.codigo ?? null,
    simulado: simulado || ehDesafioBim ? resumoSimulado(sessao.itens) : null,
    chefao,
    revisao: sessao.tipo === 'revisao' ? resumoSimulado(sessao.itens).porHabilidade : null,
    selos: rodada.novos,
    desafio
  };
  await repo.definirConfig('ultimo_resultado', resumo);
  return resumo;
}

export const ultimoResultado = () => repo.obterConfig('ultimo_resultado');
// A animação do troféu novo aparece uma vez só, mesmo que o aluno reabra o Resultado.
export const marcarTrofeuVisto = (r) => repo.definirConfig('ultimo_resultado', { ...r, trofeuVisto: true });
