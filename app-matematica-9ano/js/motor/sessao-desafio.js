// Desafio do bimestre no app (P6d): liga o código D- às sessões de questões. Regras puras em desafio.js;
// o que o aluno fez em cada desafio fica em db/desafio-repo.js. Cada tentativa é uma sessão "desafio_bimestre",
// sem correção na hora, sem dica, sem XP e sem moedas (o prêmio é o par astronauta + tatu-bola).

import * as repo from '../db/progress-repo.js';
import * as hab from '../db/hab-repo.js';
import { abrirDesafio, obterDesafio, listarDesafios, gravarTentativa } from '../db/desafio-repo.js';
import {
  lerCodigoDesafio, novoDesafio, montarDesafio, tentativasRestantes, liberou, melhorNota, podeTentar,
  dentroDoPrazo, validoAte, bateu, TENTATIVAS
} from './desafio.js';
import { criarSessao } from './sessao.js';
import { hoje, diferencaDias } from '../util/datas.js';

export const TIPO = 'desafio_bimestre';
export const ehDesafio = (texto) => /^\s*D/i.test(String(texto ?? ''));

// Situação do desafio para a tela de abertura. Devolve { erro } ou
// { codigo, bimestre, quantidade, tentativa, restantes, tentativas, melhor, fim, estado, emAndamento }.
// estado: pode | venceu | acabou | prazo | ocupado (outra sessão aberta).
export async function situacaoDesafio(texto) {
  const lido = lerCodigoDesafio(texto);
  if (!lido.valido) return { erro: 'Código não reconhecido. Confira as letras e os números com o professor.' };
  const [guardado, calendario, atual] = await Promise.all([obterDesafio(lido.codigo), hab.obterCalendario(), repo.obterSessaoAtual()]);
  const d = guardado ?? novoDesafio(lido);
  const dia = hoje();
  const emAndamento = atual?.tipo === TIPO && atual.codigo === lido.codigo;
  let estado = 'pode';
  if (liberou(d)) estado = 'venceu';
  else if (!tentativasRestantes(d)) estado = 'acabou';
  else if (!emAndamento && !dentroDoPrazo(calendario, d.bimestre, dia)) estado = 'prazo';
  else if (atual && !emAndamento) estado = 'ocupado';
  const vitoria = d.tentativas.find((t) => bateu(t.acertos, t.total)) ?? null;
  return {
    codigo: lido.codigo, bimestre: lido.bimestre, quantidade: lido.quantidade, tentativas: d.tentativas,
    tentativa: emAndamento ? atual.tentativa : d.tentativas.length + 1, restantes: tentativasRestantes(d),
    melhor: melhorNota(d), fim: validoAte(calendario, d.bimestre), estado, emAndamento, vitoria
  };
}

// Guarda o desafio do código digitado, mesmo antes da 1ª tentativa.
export const guardarDesafio = (texto) => abrirDesafio(lerCodigoDesafio(texto));

// Começa (ou retoma) a tentativa seguinte. Devolve { sessao } ou { erro }.
export async function iniciarTentativa(texto) {
  const s = await situacaoDesafio(texto);
  if (s.erro) return s;
  const atual = await repo.obterSessaoAtual();
  if (s.emAndamento) return { sessao: atual };
  if (s.estado !== 'pode') return { erro: 'Este desafio não pode ser feito agora.' };
  const lido = lerCodigoDesafio(texto);
  const prova = montarDesafio(await hab.carregarEstado(), lido, s.tentativa);
  if (!prova) return { erro: 'Este desafio ainda não tem questões no seu app. Atualize o app com internet e tente de novo.' };
  await abrirDesafio(lido);
  const sessao = await criarSessao(TIPO, { itens: prova.itens, habilidade_atual: prova.itens[0].habilidade },
    { codigo: lido.codigo, bimestre: lido.bimestre, tentativa: s.tentativa });
  return { sessao };
}

// Desafios que ainda podem ser tentados hoje (cartão de Praticar > Simulado e story da Início).
// perto: faltam 7 dias ou menos para o fim (o story ganha o anel vermelho).
export async function desafiosAbertos() {
  const [lista, calendario] = await Promise.all([listarDesafios(), hab.obterCalendario()]);
  const dia = hoje();
  return lista.filter((d) => podeTentar(d, calendario, dia)).map((d) => {
    const fim = validoAte(calendario, d.bimestre);
    return {
      codigo: d.codigo, bimestre: d.bimestre, tentativas: d.tentativas, feitas: d.tentativas.length, tentativa: d.tentativas.length + 1,
      total: TENTATIVAS, melhor: melhorNota(d), fim, perto: fim !== null && diferencaDias(dia, fim) <= 7
    };
  });
}

// Fim de uma tentativa (chamado por concluirSessao): grava a nota e devolve o resumo para a tela de resultado.
export async function fecharTentativa(sessao, acertos, total) {
  const [d, calendario] = await Promise.all([gravarTentativa(sessao.codigo, { acertos, total }), hab.obterCalendario()]);
  const atual = d ?? { tentativas: [] };
  return {
    codigo: sessao.codigo, bimestre: sessao.bimestre, tentativa: sessao.tentativa, venceu: bateu(acertos, total),
    restantes: tentativasRestantes(atual), melhor: melhorNota(atual), fim: validoAte(calendario, sessao.bimestre),
    tentativas: atual.tentativas, treinadas: atual.tentativas.reduce((n, t) => n + t.total, 0),
    prazo: dentroDoPrazo(calendario, sessao.bimestre, hoje())
  };
}
