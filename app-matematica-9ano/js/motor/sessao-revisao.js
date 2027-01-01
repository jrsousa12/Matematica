// Revisão com código no app: começa a sessão do tipo "revisao" (correção na hora, sem nota e sem relógio).
// Pode ser refeita quantas vezes quiser; XP e moedas só na primeira (sessao.repetida).

import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { lerCodigoRevisao, montarRevisao } from './codigo-revisao.js';
import { criarSessao } from './sessao.js';

// O aluno digitou um código. Devolve { erro } ou { sessao, aviso }.
export async function abrirRevisao(texto) {
  const lido = lerCodigoRevisao(texto);
  if (!lido.valido) return { erro: 'Código não reconhecido. Confira as letras e os números com o professor.' };
  const atual = await repo.obterSessaoAtual();
  if (atual) {
    if (atual.tipo === 'revisao' && atual.codigo === lido.codigo) return { sessao: atual, aviso: null };
    return { erro: 'Termine a sessão em andamento antes de começar a revisão.' };
  }
  const prova = montarRevisao(await hab.carregarEstado(), lido);
  if (!prova) return { erro: 'Esta revisão ainda não tem questões no seu app. Atualize o app com internet e tente de novo.' };
  const repetida = (await repo.listarSessoes()).some((s) => s.tipo === 'revisao' && s.codigo === lido.codigo);
  const sessao = await criarSessao('revisao', { itens: prova.itens, habilidade_atual: prova.itens[0].habilidade },
    { codigo: lido.codigo, repetida });
  return { sessao, aviso: prova.aviso };
}
