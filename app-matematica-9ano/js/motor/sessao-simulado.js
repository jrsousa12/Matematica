// Simulados no app (Fase 4, parte 4c): mini-simulado da semana e simulado por código.
// As regras puras ficam em simulado.js e codigo-simulado.js. O que já foi feito sai das sessões concluídas
// (que vão na exportação), então a regra "uma vez" continua valendo depois de restaurar em outro celular.

import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { hoje } from '../util/datas.js';
import { montarMiniSimulado, miniDisponivel, semanaDoMini, resumoSimulado } from './simulado.js';
import { lerCodigoSimulado, montarSimuladoCodigo } from './codigo-simulado.js';
import { criarSessao } from './sessao.js';

const semanasComMini = (sessoes) => sessoes.filter((s) => s.tipo === 'mini_simulado').map((s) => semanaDoMini(String(s.data).slice(0, 10)));

// O mini desta semana ainda pode ser feito?
export async function miniDaSemanaDisponivel() {
  return miniDisponivel(semanasComMini(await repo.listarSessoes()), hoje());
}

export async function iniciarMiniSimulado() {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  if (!(await miniDaSemanaDisponivel())) return null;
  return criarSessao('mini_simulado', montarMiniSimulado(await hab.carregarEstado()));
}

// O aluno digitou um código. Devolve um destes:
//   { erro }                       código inválido, sem questões ou outra sessão aberta
//   { feito: resumo }              este código já foi feito (resumo pronto para a tela de resultado)
//   { sessao, aviso }              simulado começado (aviso: conteúdo do celular mais velho que o do código)
export async function abrirSimuladoCodigo(texto) {
  const lido = lerCodigoSimulado(texto);
  if (!lido.valido) return { erro: 'Código não reconhecido. Confira as letras e os números com o professor.' };
  const atual = await repo.obterSessaoAtual();
  if (atual) {
    if (atual.tipo === 'simulado_codigo' && atual.codigo === lido.codigo) return { sessao: atual, aviso: null };
    return { erro: 'Termine a sessão em andamento antes de começar o simulado.' };
  }
  const anterior = (await repo.listarSessoes()).find((s) => s.tipo === 'simulado_codigo' && s.codigo === lido.codigo);
  if (anterior) { // mostra de novo o resultado (a tela de resultado lê o último resultado)
    const feito = await resumoDeSessaoFeita(anterior);
    await repo.definirConfig('ultimo_resultado', feito);
    return { feito };
  }
  const estado = await hab.carregarEstado();
  const prova = montarSimuladoCodigo(estado, lido);
  if (!prova) return { erro: 'Este simulado ainda não tem questões no seu app. Atualize o app com internet e tente de novo.' };
  const sessao = await criarSessao('simulado_codigo', { itens: prova.itens, habilidade_atual: prova.itens[0].habilidade },
    { codigo: lido.codigo, bimestre: lido.bimestre });
  return { sessao, aviso: prova.aviso };
}

// Refaz o resumo de um simulado já concluído a partir das respostas gravadas.
async function resumoDeSessaoFeita(sessao) {
  const respostas = (await hab.respostasDaSessao(sessao.id))
    .map((r) => ({ questao_id: r.questao_id, habilidade: r.habilidade, correta: r.correta, resposta: r.resposta }));
  return {
    tipo: sessao.tipo, codigo: sessao.codigo ?? null, acertos: sessao.acertos, total: sessao.total, xp: sessao.xp_ganho,
    moedas: null, streak: null, primeiraDoDia: false, badges: [], subiuNivel: false, dominadas: [], medalhas: [],
    itens: respostas.map((r) => ({ habilidade: r.habilidade, origem: 'simulado', correta: r.correta })),
    diagnostica: null, simulado: resumoSimulado(respostas), jaFeito: String(sessao.data).slice(0, 10)
  };
}
