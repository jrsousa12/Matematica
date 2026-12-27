// Missão extra: o que mostrar na folha das missões e o começo das 5 questões (regras em recomposicao.js).
// Vai como sessão de treino com a marca "extra" (a habilidade); o pagamento fica em sessao-fim.js.

import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { hoje } from '../util/datas.js';
import { TUDO_LIBERADO } from '../util/ambiente.js';
import { escolherExtra, montarExtra } from './recomposicao.js';
import { criarSessao } from './sessao.js';

// null = nada a oferecer (também com outra sessão aberta, que precisa terminar antes).
// Senão: { codigo, titulo, licao, andamento }.
export async function situacaoExtra(teste = TUDO_LIBERADO) {
  const [atual, habilidades] = await Promise.all([repo.obterSessaoAtual(), hab.listarHabilidades()]);
  if (atual) {
    const h = habilidades.find((x) => x.codigo === atual.extra);
    return h ? { codigo: h.codigo, titulo: h.titulo, andamento: true } : null;
  }
  const [dominio, licoes, feita] = await Promise.all([hab.listarDominioHab(), hab.listarLicoesHab(), repo.obterConfig('missao_extra')]);
  const abertas = (await hab.liberadasHoje(habilidades)).liberadas.map((l) => l.codigo);
  const x = escolherExtra({ habilidades, abertas, dominio, licoes, dia: hoje(), feitaEm: feita?.dia, teste });
  return x && { ...x, andamento: false };
}

// null quando a habilidade não está aberta.
export async function iniciarExtra(habilidade) {
  const atual = await repo.obterSessaoAtual();
  if (atual) return atual;
  return criarSessao('treino', montarExtra(await hab.carregarEstado(), habilidade), { extra: habilidade });
}
