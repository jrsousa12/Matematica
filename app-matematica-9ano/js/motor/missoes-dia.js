// Missões do dia (P5a): 3 tarefas curtas por dia, sorteadas pela data. Regras puras, sem tela nem banco.
// As "Contas do dia" são sempre uma das 3 (decisão do professor, 30/12/2026); as outras duas são sorteadas.
// Só entram as que dá para cumprir naquele dia. Não cumpriu, some à meia-noite sem perder nada (decisão 4 A).
// O estado do dia guarda o sorteio e as metas: se o aluno zera o caderno no meio do dia, as missões não mudam.

import { embaralhar } from './embaralhar.js';
import { listarErros, totalErros } from './caderno.js';
import { habilidadesRelampago } from './relampago.js';
import { CONTAS_POR_DIA } from './contas-treino.js';

export const QUANTAS = 3;
export const SEGUIDAS = 5;
export const ERROS = 3;

// Catálogo. "pode" diz se a missão faz sentido hoje; "meta" diz quanto falta para cumprir.
export const TIPOS = {
  trilha: { pode: (c) => c.podeMissao && !c.semLiberacao, meta: () => 1, titulo: () => 'Faça a missão da trilha' },
  seguidas: { pode: (c) => c.podeMissao && !c.semLiberacao, meta: () => SEGUIDAS, titulo: (m) => `Acerte ${m} seguidas` },
  erros: { pode: (c) => (c.errosNoCaderno || 0) > 0, meta: (c) => Math.min(ERROS, c.errosNoCaderno),
    titulo: (m) => (m === 1 ? 'Revise 1 erro' : `Revise ${m} erros`) },
  estudo: { pode: (c) => Boolean(c.temEstudo), meta: () => 1, titulo: () => 'Leia uma colinha ou lição' },
  relampago: { pode: (c) => Boolean(c.podeRelampago), meta: () => 1, titulo: () => 'Faça um treino relâmpago' },
  contas: { fixa: true, pode: (c) => Boolean(c.podeContas), meta: () => CONTAS_POR_DIA, titulo: (m) => `Faça as ${m} contas do dia` }
};

const ZERO = { trilha: 0, seguidas: 0, atual: 0, erros: 0, estudo: 0, relampago: 0, contas: 0 };

// ctx = { podeMissao, semLiberacao, errosNoCaderno, temEstudo, podeRelampago, podeContas }
// Montado do estado do motor (carregarEstado) e das lições: o que o aluno consegue fazer hoje.
export function contexto(estado, licoes = []) {
  const abertas = new Set(estado.liberadas.map((l) => l.codigo));
  return {
    semLiberacao: abertas.size === 0,
    podeMissao: estado.questoes.some((q) => abertas.has(q.habilidade) && q.uso !== 'diagnostica' && q.ativa !== false),
    errosNoCaderno: totalErros(listarErros(estado)),
    temEstudo: licoes.some((l) => abertas.has(l.habilidade)),
    podeRelampago: habilidadesRelampago(estado).length > 0,
    podeContas: true // aberto desde o primeiro dia, sem depender da liberação
  };
}

export const disponiveis = (ctx = {}) => Object.keys(TIPOS).filter((id) => TIPOS[id].pode(ctx));

// Sorteio do dia: mesma data e mesmo aluno (semente) dão as mesmas missões. Menos de 3 possíveis, vêm as que houver.
export function sortearMissoes(dia, ctx = {}, semente = '') {
  const podem = disponiveis(ctx), fixas = podem.filter((id) => TIPOS[id].fixa);
  const ids = embaralhar(podem.filter((id) => !TIPOS[id].fixa), `${dia}|${semente}`).slice(0, QUANTAS - fixas.length);
  ids.splice(1, 0, ...fixas); // a fixa fica no meio, como na prévia
  return { dia, ids, metas: Object.fromEntries(ids.map((id) => [id, TIPOS[id].meta(ctx)])), contagem: { ...ZERO } };
}

// Estado de hoje: o guardado, se for de hoje; senão, sorteio novo (o de ontem some).
export const missoesDoDia = (guardado, dia, ctx, semente) =>
  (guardado && guardado.dia === dia ? guardado : sortearMissoes(dia, ctx, semente));

// Soma um acontecimento ao estado de hoje. Não altera o objeto recebido; de outro dia, ignora.
// evento: { tipo: 'missao' | 'resposta' (com certa) | 'erro_revisado' | 'estudo' | 'relampago' | 'conta' }
export function registrar(estado, evento, dia) {
  if (!estado || estado.dia !== dia) return estado;
  const c = { ...ZERO, ...estado.contagem };
  if (evento.tipo === 'missao') c.trilha += 1;
  else if (evento.tipo === 'resposta') {
    c.atual = evento.certa ? c.atual + 1 : 0;
    c.seguidas = Math.max(c.seguidas, c.atual);
  } else if (evento.tipo === 'erro_revisado') c.erros += 1;
  else if (evento.tipo === 'estudo') c.estudo += 1;
  else if (evento.tipo === 'relampago') c.relampago += 1;
  else if (evento.tipo === 'conta') c.contas += 1;
  else return estado;
  return { ...estado, contagem: c };
}

// Lista pronta para a tela: título, meta, quanto já fez (no máximo a meta), porcentagem e se cumpriu.
// trilhas = missões da trilha feitas hoje (mesmo que "trilha" não esteja entre as 3): cada uma dá um baú pequeno (P5d).
export function progresso(estado) {
  const c = { ...ZERO, ...estado?.contagem };
  const lista = (estado?.ids || []).map((id) => {
    const meta = estado.metas[id];
    const feito = Math.min(meta, c[id]);
    return { id, titulo: TIPOS[id].titulo(meta), meta, feito, pct: Math.round((feito / meta) * 100), cumprida: feito >= meta };
  });
  const cumpridas = lista.filter((m) => m.cumprida).length;
  return { lista, cumpridas, todas: lista.length > 0 && cumpridas === lista.length, trilhas: c.trilha };
}
