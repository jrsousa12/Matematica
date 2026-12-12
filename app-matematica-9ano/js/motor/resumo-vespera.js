// Dados do plano da véspera (F5.2): a prova mais próxima, as fichas que mais pedem revisão, os erros do caderno
// e se o mini-simulado desta semana ainda pode ser feito. A tela só desenha.

import * as hab from '../db/hab-repo.js';
import * as repo from '../db/progress-repo.js';
import { proximaProva, habilidadesParaRever } from './prova.js';
import { listarErros, totalErros } from './caderno.js';
import { miniDaSemanaDisponivel } from './sessao-simulado.js';

export async function resumoVespera() {
  const estado = await hab.carregarEstado();
  const prova = proximaProva(estado.calendario, estado.dia);
  const comLicao = new Set((await hab.listarLicoesHab()).map((l) => l.habilidade));
  const comQuestao = new Set(estado.questoes.filter((q) => q.uso !== 'diagnostica' && q.ativa !== false).map((q) => q.habilidade));
  const elegiveis = new Set([...comLicao].filter((c) => comQuestao.has(c)));
  const fichas = prova ? habilidadesParaRever({ ...estado, comQuestao: elegiveis }, prova) : [];
  return {
    prova,
    fichas: fichas.map(({ codigo, titulo, nota }) => ({ codigo, titulo, nota })),
    erros: totalErros(listarErros(estado)),
    miniLivre: await miniDaSemanaDisponivel(),
    sessaoEmAndamento: Boolean(await repo.obterSessaoAtual())
  };
}
