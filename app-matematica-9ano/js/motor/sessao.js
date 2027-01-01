// Fluxo das sessões do aluno (Fase 3): missão, treino, desafio e diagnóstica. Simulados (Fase 4): sessao-simulado.js.
// A UI chama só estas funções. As regras puras ficam em missao.js, dominio.js, revisao.js e avaliar.js.
// A sessão inteira é planejada ao começar (sessao.plano) e salva a cada resposta: se o app fechar, continua dali.

import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { hoje, isoLocal } from '../util/datas.js';
import { novoId } from '../util/ids.js';
import { montarTreinoErros } from './caderno.js';
import { montarMissao, montarTreino, escolherDesafio, montarDiagnostica } from './missao.js';
import { montarChefao } from './chefao.js';
import { registrarResposta } from './dominio.js';
import { processarResposta, novaHabilidade } from './revisao.js';
import { avaliarResposta, respostaCerta } from './avaliar.js';
import { habilidadeAtual } from './liberacao.js';
import * as gami from './gamification.js';
import { contarMissao } from '../db/missoes-repo.js';
import { anotarFeito } from '../db/conquistas-repo.js';

const TIPOS = { missao: 'missao', treino: 'treino', desafio: 'desafio', diagnostica: 'diagnostica',
  mini_simulado: 'mini_simulado', simulado_codigo: 'simulado_codigo', chefao: 'chefao', desafio_bimestre: 'desafio_bimestre', ferias: 'ferias', revisao: 'revisao' };

// Sem correção na hora (como numa prova): a diagnóstica, os simulados, o chefão, o desafio do bimestre e o relâmpago.
export const semCorrecao = (sessao) => ['diagnostica', 'mini_simulado', 'simulado_codigo', 'chefao', 'desafio_bimestre'].includes(sessao?.tipo) || Boolean(sessao?.relampago);

export async function criarSessao(tipo, planejada, extra = {}) {
  if (!planejada) return null;
  const plano = planejada.itens;
  const sessao = {
    id: novoId('s'), tipo: TIPOS[tipo], data: hoje(), iniciada_em: isoLocal(), plano, itens: [],
    corrente: plano[0], habilidade_atual: planejada.habilidade_atual ?? null, xp_ganho: 0, moedas_ganhas: 0,
    dominadas: [], medalhas: [], exibida_em: Date.now(), ...extra
  };
  await repo.salvarSessaoAtual(sessao);
  await repo.registrarEvento('sessao_iniciada', { id: sessao.id, tipo });
  return sessao;
}

// Se já há sessão em andamento, devolve a mesma (o aluno retoma de onde parou).
export async function iniciarMissao() {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  return criarSessao('missao', montarMissao(await hab.carregarEstado()));
}

export async function iniciarTreino(habilidade) {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  return criarSessao('treino', montarTreino(await hab.carregarEstado(), habilidade));
}

// Caderno de erros (F3.1): sessão de treino só com as questões que estão na fila de revisão.
export async function iniciarTreinoErros() {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  return criarSessao('treino', montarTreinoErros(await hab.carregarEstado()));
}

export async function desafioDisponivel() {
  return (await repo.obterConfig('desafio_data')) !== hoje();
}

export async function iniciarDesafio() {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  if (!(await desafioDisponivel())) return null;
  const sessao = await criarSessao('desafio', escolherDesafio(await hab.carregarEstado()));
  if (sessao) await repo.definirConfig('desafio_data', hoje());
  return sessao;
}

export async function iniciarChefao(bimestre) {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  return criarSessao('chefao', montarChefao(await hab.carregarEstado(), bimestre), { bimestre });
}

export async function iniciarDiagnostica(bimestre) {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  const feitas = await repo.obterConfig('diagnostica_feita');
  if (feitas[bimestre]) return null;
  const plano = montarDiagnostica(await hab.carregarEstado(), bimestre);
  return criarSessao('diagnostica', plano, { bimestre });
}

// "Refazer só os erros" (F3.3): rodada curta com as questões erradas da sessão que acabou. Não dá XP nem moedas
// (sessao.refazer) e, como no treino, a origem "treino" não mexe na revisão espaçada.
export async function iniciarRefazerErros(erradas) {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  if (!erradas?.length) return null;
  const itens = erradas.map((e) => ({ questao_id: e.questao_id, origem: 'treino', habilidade: e.habilidade, nivel: e.nivel }));
  return criarSessao('treino', { itens, habilidade_atual: itens[0].habilidade }, { refazer: true });
}

export const sessaoEmAndamento = () => repo.obterSessaoAtual();
export const questaoCorrente = (sessao) => (sessao?.corrente ? hab.obterQuestaoHab(sessao.corrente.questao_id) : null);
export const sessaoTerminada = (sessao) => !sessao.corrente;

// Corrige e registra a resposta da questão corrente (tudo numa transação). Retorna null se o texto digitado
// não é um número (nada é gravado). Senão: { sessao, correta, questao, xp, motivo, certa, dominouAgora, medalhaNova }.
export async function responder(sessao, bruto) {
  const questao = await hab.obterQuestaoHab(sessao.corrente.questao_id);
  const av = avaliarResposta(questao, bruto);
  if (!av.lida) return null;
  const dia = hoje();
  const quando = isoLocal();
  const item = sessao.corrente;
  const diag = ['diagnostica', 'chefao', 'desafio_bimestre'].includes(sessao.tipo); // sem XP, moedas nem domínio
  const estado = await hab.carregarEstado();
  let progresso = estado.progresso;
  let dominio = null;
  let efeito = { colocar: [], remover: [], revisao21: false };
  let dominou = false;
  let medalhaNova = null;

  if (!diag) {
    efeito = processarResposta(estado.fila, {
      questao_id: questao.id, habilidade: questao.habilidade, correta: av.correta, origem: item.origem,
      item_revisao: item.revisao_item ?? null, dia
    });
    const r = registrarResposta(estado.dominio.find((d) => d.habilidade === questao.habilidade), questao.habilidade,
      { questao_id: questao.id, tipo: questao.tipo, correta: av.correta }, quando, { revisao21: efeito.revisao21 });
    dominio = r.dominio;
    dominou = r.dominouAgora;
    medalhaNova = r.medalhaNova;
    if (dominou) efeito.colocar = efeito.colocar.filter((c) => c.item !== questao.habilidade).concat(novaHabilidade(questao.habilidade, dia));
  }

  let xp = diag ? 0 : gami.xpPorResposta(av.correta) * (sessao.tipo === 'ferias' ? 2 : 1); // férias: XP em dobro
  if (sessao.tipo === 'desafio' && av.correta) xp += gami.XP.desafio;
  let moedas = diag ? 0 : gami.moedasPorResposta(av.correta);
  if (dominou) { xp += gami.XP.habilidade; moedas += gami.MOEDAS.habilidade; }
  if (sessao.refazer || sessao.relampago || sessao.repetida) { xp = 0; moedas = 0; }
  progresso = gami.atualizarSequencia(gami.aplicarGanhos(progresso, xp, moedas), av.correta);

  const resposta = {
    id: novoId('r'), sessao_id: sessao.id, questao_id: questao.id, habilidade: questao.habilidade, tipo: questao.tipo,
    origem: item.origem, correta: av.correta, resposta: av.resposta,
    tempo_seg: Math.max(1, Math.round((Date.now() - (sessao.exibida_em || Date.now())) / 1000)), respondida_em: quando
  };
  const s = { ...sessao, itens: [...sessao.itens, { ...item, correta: av.correta, resposta: av.resposta }] };
  s.corrente = sessao.plano[s.itens.length] ?? null;
  s.xp_ganho += xp;
  s.moedas_ganhas += moedas;
  s.exibida_em = Date.now();
  if (dominou) s.dominadas = [...s.dominadas, questao.habilidade];
  if (medalhaNova) s.medalhas = [...s.medalhas, { habilidade: questao.habilidade, medalha: medalhaNova }];

  if (dominou || progresso.habilidade_atual === null) {
    const dominios = dominio ? [...estado.dominio.filter((d) => d.habilidade !== dominio.habilidade), dominio] : estado.dominio;
    const comQuestao = new Set(estado.questoes.filter((q) => q.uso !== 'diagnostica').map((q) => q.habilidade));
    progresso = { ...progresso, habilidade_atual: habilidadeAtual({ liberadas: estado.liberadas, dominio: dominios, comQuestao }) };
  }
  await hab.gravarRespostaHab({
    resposta, dominio, filaColocar: efeito.colocar, filaRemover: efeito.remover, progresso, sessaoAtual: s
  });
  for (const x of efeito.remover) { // conquista "Caderno limpo": questão que saiu do caderno de erros
    if (estado.fila.some((f) => f.item === x && f.tipo_item === 'questao')) await anotarFeito('caderno', x);
  }
  if (!semCorrecao(sessao)) { // missões do dia (P5b): corrida de acertos e erro do caderno revisado
    const doCaderno = estado.fila.some((f) => f.tipo_item === 'questao' && f.item === questao.id);
    await contarMissao({ tipo: 'resposta', certa: av.correta }, ...(doCaderno ? [{ tipo: 'erro_revisado' }] : []));
  }
  return { sessao: s, correta: av.correta, questao, xp, motivo: av.motivo, certa: respostaCerta(questao),
    dominouAgora: dominou, medalhaNova };
}
