// Monta os dados (view-models) que as telas exibem. A UI apenas renderiza.

import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { diferencaDias } from '../util/datas.js';
import { progressoNivel, BADGES } from './gamification.js';
import { situacaoStreak } from './streak.js';
import { percentualRecente } from './dominio.js';
import { progressoBanco } from './banco.js';
import { vencidas } from './revisao.js';
import { habilidadeAtual } from './liberacao.js';
import { montarMissao, tamanhoDaMissao, bimestresComDiagnostica } from './missao.js';
import { desafioDisponivel } from './sessao.js';
import { proximaProva } from './prova.js';
import { chefoesDisponiveis, listaTrofeus } from './chefao.js';
import { figurinhasDoAlbum, resumoAlbum } from './album.js';
import { extrairTarefaDaUrl, resumoSemana } from './tarefas-link.js';

const porHabilidade = (dominio) => new Map(dominio.map((d) => [d.habilidade, d]));

function resumoDominio(d) {
  if (!d || !d.ultimas.length) return { situacao: 'nova', percentual: null, medalha: d?.medalha ?? null, respondidas: 0, ultimas: 0, certasUltimas: 0 };
  return { situacao: d.situacao, percentual: percentualRecente(d.ultimas), medalha: d.medalha, respondidas: d.total,
    ultimas: d.ultimas.length, certasUltimas: d.ultimas.filter((u) => u.correta).length };
}

export async function resumoHome() {
  const estado = await hab.carregarEstado();
  const { progresso, habilidades, dominio, fila, liberadas, dia } = estado;
  const tarefaUrl = extrairTarefaDaUrl();
  if (tarefaUrl) await repo.definirConfig('tarefa_professor', tarefaUrl);
  const [perfil, sessao, log, lembreteDias, temDesafio, freezeAtivo, sessoes, feitas, trofeus, tarefaProf] = await Promise.all([
    repo.obterPerfil(), repo.obterSessaoAtual(), repo.obterExportLog(), repo.obterConfig('lembrete_exportacao_dias'),
    desafioDisponivel(), repo.obterConfig('freeze_automatico'), repo.listarSessoes(), repo.obterConfig('diagnostica_feita'), repo.obterConfig('trofeus_bimestre'), repo.obterConfig('tarefa_professor')
  ]);
  const dom = porHabilidade(dominio);
  const comQuestao = new Set(estado.questoes.filter((q) => q.uso !== 'diagnostica').map((q) => q.habilidade));
  const codigoAtual = progresso.habilidade_atual ?? habilidadeAtual({ liberadas, dominio, comQuestao });
  const atual = habilidades.find((h) => h.codigo === codigoAtual) ?? null;
  const referencia = log.ultima_exportacao || perfil.criado_em;
  const diasSemExportar = referencia ? diferencaDias(String(referencia).slice(0, 10), dia) : 0;
  const medalhas = { bronze: 0, prata: 0, ouro: 0 };
  dominio.forEach((d) => { if (d.medalha) medalhas[d.medalha] += 1; });

  return {
    nome: perfil.nome.split(' ')[0],
    progresso,
    nivel: progressoNivel(progresso.xp_total),
    streak: situacaoStreak(progresso, dia),
    freezeDisponivel: freezeAtivo && (progresso.freezes_usados_semana || 0) < 1,
    habilidade: atual,
    dominioAtual: atual ? resumoDominio(dom.get(atual.codigo)) : null,
    prova: proximaProva(estado.calendario, dia),
    semLiberacao: liberadas.length === 0,
    podeMissao: Boolean(montarMissao(estado)),
    tamanhoMissao: tamanhoDaMissao(estado),
    revisaoPendente: vencidas(fila, dia).length,
    sessaoEmAndamento: sessao,
    desafioDisponivel: temDesafio,
    sessoesHoje: sessoes.filter((s) => s.tipo === 'missao' && String(s.data).slice(0, 10) === dia).length,
    diagnosticas: bimestresComDiagnostica(estado, feitas),
    chefoes: chefoesDisponiveis(estado, trofeus || {}),
    trofeus: Object.keys(trofeus || {}).map(Number),
    tarefaProfessor: tarefaProf || null,
    resumoSemana: resumoSemana(sessoes, estado.respostas, dia),
    medalhas,
    lembrarExportacao: diasSemExportar >= (lembreteDias || 7),
    diasSemExportar,
    nuncaExportou: !log.ultima_exportacao
  };
}

// Mapa do ano: habilidades por bimestre, com a situação de cada uma.
export async function resumoMapa() {
  const estado = await hab.carregarEstado();
  const licoes = await hab.listarLicoesHab();
  const dom = porHabilidade(estado.dominio);
  const abertas = new Map(estado.liberadas.map((l) => [l.codigo, l]));
  const nQuestoes = new Map();
  estado.questoes.filter((q) => q.uso !== 'diagnostica' && q.ativa !== false)
    .forEach((q) => nQuestoes.set(q.habilidade, (nQuestoes.get(q.habilidade) || 0) + 1));
  const itens = estado.habilidades.map((h) => {
    const aberta = abertas.has(h.codigo);
    const n = nQuestoes.get(h.codigo) || 0;
    const d = resumoDominio(dom.get(h.codigo));
    let situacao = 'fechada';
    if (aberta) situacao = n === 0 ? 'em_breve' : d.situacao;
    const doBanco = estado.questoes.filter((q) => q.habilidade === h.codigo && q.uso !== 'diagnostica' && q.ativa !== false);
    return { ...h, situacao, aberta, questoes: n, banco: progressoBanco(doBanco, estado.respostas.filter((r) => r.habilidade === h.codigo)), temLicao: licoes.some((l) => l.habilidade === h.codigo),
      percentual: d.percentual, medalha: d.medalha, respondidas: d.respondidas, ultimas: d.ultimas, certasUltimas: d.certasUltimas };
  });
  const numeros = [...new Set(itens.map((i) => i.bimestre))].sort((a, b) => a - b);
  return {
    bimestres: numeros.map((n) => ({ numero: n, habilidades: itens.filter((i) => i.bimestre === n) })),
    atual: estado.progresso.habilidade_atual,
    codigos: estado.codigos.map((c) => c.codigo),
    calendarioVersao: estado.calendario?.versao ?? null
  };
}

export async function resumoHabilidade(codigo) {
  const mapa = await resumoMapa();
  const item = mapa.bimestres.flatMap((b) => b.habilidades).find((h) => h.codigo === codigo);
  if (!item) return null;
  const licoes = (await hab.listarLicoesHab()).filter((l) => l.habilidade === codigo)
    .sort((a, b) => a.id.localeCompare(b.id)).map((l) => ({ id: l.id, titulo: l.titulo }));
  const fila = await hab.listarRevisao();
  return { ...item, licoes, revisoes: fila.filter((f) => f.habilidade === codigo).length };
}

export async function resumoPerfil() {
  const [perfil, progresso, respostas, sessoes, badges, log, dominio, habilidades, trofeus, selos] = await Promise.all([
    repo.obterPerfil(), repo.obterProgresso(), repo.listarRespostas(), repo.listarSessoes(),
    repo.listarBadges(), repo.obterExportLog(), hab.listarDominioHab(), hab.listarHabilidades(), repo.obterConfig('trofeus_bimestre'),
    repo.obterConfig('selos')
  ]);
  const conquistadas = new Map(badges.filter((b) => b.conquistada).map((b) => [b.id, b]));
  const valem = respostas.filter((r) => r.origem !== 'diagnostica');
  const acertos = valem.filter((r) => r.correta).length;
  return {
    perfil,
    progresso,
    nivel: progressoNivel(progresso.xp_total),
    estatisticas: {
      questoes: valem.length,
      percentual: valem.length ? Math.round((acertos / valem.length) * 100) : null,
      missoes: sessoes.filter((s) => s.tipo === 'missao').length,
      desafios: sessoes.filter((s) => s.tipo === 'desafio').length,
      dominadas: dominio.filter((d) => d.medalha === 'prata' || d.medalha === 'ouro').length
    },
    badges: BADGES.map((b) => ({ ...b, conquistada: conquistadas.has(b.id),
      conquistada_em: conquistadas.has(b.id) ? conquistadas.get(b.id).conquistada_em : null })),
    album: resumoAlbum(figurinhasDoAlbum(habilidades, dominio)),
    trofeus: listaTrofeus(trofeus || {}),
    selos,
    exportacao: log
  };
}
