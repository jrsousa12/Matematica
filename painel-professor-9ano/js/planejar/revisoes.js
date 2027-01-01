// Revisão com código (31/12/2026): o professor escolhe até 6 habilidades de qualquer bimestre. Funções puras.
// As questões saem das MESMAS funções do app (js/compartilhado/motor/codigo-revisao.js): o que ele projeta é o que o
// aluno recebe. O registro vai para a tabela "simulados" com tipo 'revisao' (sem tabela nova).

import { criarCodigoRevisao, lerCodigoRevisao, montarRevisao, posicoesDe } from '../compartilhado/motor/codigo-revisao.js';
import { resultadosSimulados } from './simulados.js';

export { QUANTIDADES, MAX_HABILIDADES } from '../compartilhado/motor/codigo-revisao.js';

export const ehRevisao = (registro) => registro?.tipo === 'revisao';

export function novaRevisao({ nome, escolhidas, quantidade, semente, conteudo, agora }) {
  const codigo = criarCodigoRevisao({ posicoes: posicoesDe(conteudo.habilidades, escolhidas), quantidade, semente });
  return {
    codigo, tipo: 'revisao', nome: String(nome || '').trim() || 'Revisão', criado_em: agora,
    habilidades: escolhidas, quantidade, semente, content_version: conteudo.content_version
  };
}

// As questões do código, na ordem do celular: [{ questao, habilidade }] (vazio se o código não monta nada).
export function questoesDaRevisao(conteudo, codigo) {
  const prova = montarRevisao(conteudo, codigo);
  if (!prova) return [];
  const porId = new Map(conteudo.questoes.map((q) => [q.id, q]));
  return prova.itens.map((i) => ({ habilidade: i.habilidade, questao: porId.get(i.questao_id) }));
}

// Resultados por revisão, com a primeira tentativa de cada aluno (é o que mostra o que ele sabia).
export function resultadosRevisoes(itens, salvos) {
  return resultadosSimulados(itens, salvos.filter(ehRevisao), {
    tipo: 'revisao', ler: lerCodigoRevisao, semNome: 'Revisão sem nome', primeira: true
  });
}
