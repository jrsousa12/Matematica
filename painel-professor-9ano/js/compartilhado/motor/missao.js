// Montagem das sessões (Fase 3, parte 3d): missão do dia (8 questões), treino livre, desafio e diagnóstica.
// Funções puras, sem banco. A sessão inteira é planejada de uma vez e guardada: retomar é só continuar a lista.
// estado: { questoes, habilidades, liberadas: [{codigo}], dominio, fila, respostas, dia, adaptada (opcional) }.

import { vencidas } from './revisao.js';
import { ordenarHabilidades } from './liberacao.js';
import { TAMANHO_ADAPTADA, CURVA_ADAPTADA, POSICOES_REVISAO_ADAPTADA, semDificeis } from './trilha-adaptada.js';

export const TAMANHO_MISSAO = 8;
export const MAX_REVISAO = 3;
export const POSICOES_REVISAO = [1, 4, 6];            // onde as revisões entram na missão
const NIVEL = { facil: 1, media: 2, dificil: 3 };
const CURVA = [1, 2, 2, 3, 2, 3, 2, 1];               // dificuldade desejada em cada posição
const CURVA_REFORCO = [1, 1, 2, 1, 2, 1, 2, 1];       // reforço: só fácil e média
// Quantas questões tem a missão deste aluno (5 na trilha adaptada).
export const tamanhoDaMissao = (estado) => (estado.adaptada ? TAMANHO_ADAPTADA : TAMANHO_MISSAO);
export const nivelDe = (q) => NIVEL[q.dificuldade] || 2;

export function embaralhar(lista, rand) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Última resposta de cada questão: { correta, em }.
function historico(respostas) {
  const h = new Map();
  for (const r of respostas) {
    if (r.origem === 'diagnostica') continue;
    const antes = h.get(r.questao_id);
    if (!antes || String(r.respondida_em) >= antes.em) h.set(r.questao_id, { correta: r.correta, em: String(r.respondida_em) });
  }
  return h;
}

const praticaveis = (questoes) => questoes.filter((q) => q.ativa !== false && q.uso !== 'diagnostica');

// Melhor questão para o alvo de dificuldade: no máximo 1 nível longe do alvo, depois nunca vista, errada antes
// de acertada, a mais próxima do alvo e a respondida há mais tempo.
export function melhor(candidatas, alvo, hist, rand) {
  const chave = (q) => {
    const h = hist.get(q.id);
    const dist = Math.abs(nivelDe(q) - alvo);
    return [dist > 1 ? 1 : 0, h ? (h.correta ? 2 : 1) : 0, dist, h ? h.em : ''];
  };
  return embaralhar(candidatas, rand).sort((a, b) => {
    const x = chave(a), y = chave(b);
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
    return 0;
  })[0] ?? null;
}

export function indice(estado) {
  const dominio = new Map(estado.dominio.map((d) => [d.habilidade, d]));
  const abertas = new Set(estado.liberadas.map((l) => l.codigo));
  const ordem = ordenarHabilidades(estado.habilidades).map((h) => h.codigo).filter((c) => abertas.has(c));
  const questoes = praticaveis(estado.questoes);
  const comQuestao = new Set(questoes.map((q) => q.habilidade));
  return { dominio, ordem: ordem.filter((c) => comQuestao.has(c)), questoes, hist: historico(estado.respostas) };
}

// Habilidades onde a missão busca questões: as abertas e ainda não dominadas, na ordem do ano.
// Se todas estão dominadas, vale a mais antiga (o aluno não fica sem missão).
function prioridade(ix) {
  const abertas = ix.ordem.filter((c) => ix.dominio.get(c)?.situacao !== 'dominada');
  return abertas.length ? abertas : ix.ordem;
}

function curvaDe(dom) {
  if (dom?.situacao === 'reforco') return { curva: CURVA_REFORCO, origem: 'reforco' };
  if (dom?.inicio === 'adiantado' && (dom.ultimas?.length ?? 0) < 5) return { curva: CURVA.map((n) => Math.min(3, n + 1)), origem: 'missao' };
  return { curva: CURVA, origem: 'missao' };
}

// Revisões do dia: até `max` (3) itens vencidos (os mais atrasados), cada um vira uma questão.
function escolherRevisoes(estado, ix, usadas, rand, max) {
  const out = [];
  for (const item of vencidas(estado.fila, estado.dia)) {
    if (out.length >= max) break;
    const ativas = ix.questoes.filter((q) => !usadas.has(q.id));
    let q = null;
    if (item.tipo_item === 'questao') q = ativas.find((x) => x.id === item.item) ?? null;
    else q = melhor(ativas.filter((x) => x.habilidade === item.item && nivelDe(x) >= 2), 2, ix.hist, rand)
      ?? melhor(ativas.filter((x) => x.habilidade === item.item), 2, ix.hist, rand);
    if (!q) continue;
    usadas.add(q.id);
    out.push({ questao_id: q.id, origem: 'revisao', habilidade: q.habilidade, revisao_item: item.item, nivel: nivelDe(q) });
  }
  return out;
}

// Preenche `quantas` posições com questões das habilidades de `prio`, pela ordem de prioridade.
// curvaFixa (trilha adaptada): vale no lugar da curva da habilidade, e só sai da dificuldade pedida se ela acabar.
function preencher({ estado, ix, prio, quantas, usadas, posicoes, rand, curvaFixa = null }) {
  const emFila = new Set(estado.fila.filter((f) => f.tipo_item === 'questao').map((f) => f.item));
  const out = [];
  for (let k = 0; k < quantas; k++) {
    const pos = posicoes[k];
    let escolhida = null;
    let origem = 'missao';
    for (const hab of prio) {
      const doHab = ix.questoes.filter((q) => q.habilidade === hab && !usadas.has(q.id));
      const livres = doHab.filter((q) => !emFila.has(q.id));
      const { curva, origem: o } = curvaDe(ix.dominio.get(hab));
      const alvo = (curvaFixa ?? curva)[pos % (curvaFixa ?? curva).length];
      const candidatas = livres.length ? livres : doHab;
      const exatas = curvaFixa ? candidatas.filter((q) => nivelDe(q) === alvo) : [];
      escolhida = melhor(exatas.length ? exatas : candidatas, alvo, ix.hist, rand);
      if (escolhida) { origem = o; break; }
    }
    if (!escolhida) break;
    usadas.add(escolhida.id);
    out.push({ questao_id: escolhida.id, origem, habilidade: escolhida.habilidade, nivel: nivelDe(escolhida) });
  }
  return out;
}

// Missão do dia: até 3 revisões nas posições 2, 5 e 7; o resto vem das habilidades abertas, a atual primeiro.
// Trilha adaptada: 5 questões (4 fáceis e 1 média), nenhuma difícil e no máximo 1 revisão.
export function montarMissao(completo, rand = Math.random) {
  const adaptada = Boolean(completo.adaptada);
  const estado = adaptada ? semDificeis(completo) : completo;
  const posicoesRevisao = adaptada ? POSICOES_REVISAO_ADAPTADA : POSICOES_REVISAO;
  const ix = indice(estado);
  const prio = prioridade(ix);
  if (!ix.questoes.length || !ix.ordem.length) return null;
  const usadas = new Set();
  const revisoes = escolherRevisoes(estado, ix, usadas, rand, adaptada ? 1 : MAX_REVISAO);
  const total = tamanhoDaMissao(estado);
  const posRev = posicoesRevisao.slice(0, revisoes.length);
  const posLivres = Array.from({ length: total }, (_, i) => i).filter((i) => !posRev.includes(i));
  const novas = preencher({ estado, ix, prio, quantas: posLivres.length, usadas, posicoes: posLivres, rand,
    curvaFixa: adaptada ? CURVA_ADAPTADA : null });
  const itens = [];
  let r = 0, n = 0;
  for (let i = 0; i < total; i++) {
    if (posRev.includes(i)) itens.push(revisoes[r++]);
    else if (n < novas.length) itens.push(novas[n++]);
  }
  const completos = itens.filter(Boolean);
  return completos.length ? { itens: completos, habilidade_atual: prio[0] ?? null } : null;
}

// Treino livre: 8 questões de uma habilidade aberta escolhida pelo aluno.
// curvaFixa: dificuldade de cada posição no lugar da curva da habilidade (missão extra, recomposicao.js).
export function montarTreino(estado, habilidade, rand = Math.random, quantas = TAMANHO_MISSAO, curvaFixa = null) {
  const ix = indice(estado);
  if (!ix.ordem.includes(habilidade)) return null;
  const usadas = new Set();
  const itens = preencher({ estado: { ...estado, fila: [] }, ix, prio: [habilidade], quantas,
    usadas, posicoes: Array.from({ length: quantas }, (_, i) => i), rand, curvaFixa })
    .map((i) => ({ ...i, origem: 'treino' }));
  return itens.length ? { itens, habilidade_atual: habilidade } : null;
}

// Desafio do dia: uma questão difícil das habilidades abertas (as ainda não acertadas primeiro).
export function escolherDesafio(estado, rand = Math.random) {
  const ix = indice(estado);
  const abertas = new Set(ix.ordem);
  const dificeis = ix.questoes.filter((q) => q.dificuldade === 'dificil' && abertas.has(q.habilidade));
  const q = embaralhar(dificeis, rand).sort((a, b) => {
    const ha = ix.hist.get(a.id), hb = ix.hist.get(b.id);
    return (ha?.correta ? 1 : 0) - (hb?.correta ? 1 : 0);
  })[0];
  return q ? { itens: [{ questao_id: q.id, origem: 'desafio', habilidade: q.habilidade, nivel: 3 }], habilidade_atual: q.habilidade } : null;
}

// ---------- Diagnóstica (parte 3h): 2 questões por habilidade do bimestre, só as de uso "diagnostica" ----------
function diagnosticas(estado, bimestre) {
  const abertas = new Set(estado.liberadas.map((l) => l.codigo));
  const doBimestre = ordenarHabilidades(estado.habilidades).filter((h) => h.bimestre === bimestre && abertas.has(h.codigo));
  return doBimestre.map((h) => ({
    habilidade: h.codigo,
    questoes: estado.questoes.filter((q) => q.habilidade === h.codigo && q.uso === 'diagnostica' && q.ativa !== false)
  })).filter((x) => x.questoes.length);
}

export function bimestresComDiagnostica(estado, feitas = {}) {
  const bimestres = [...new Set(estado.habilidades.map((h) => h.bimestre))].sort((a, b) => a - b);
  return bimestres.filter((b) => !feitas[b] && diagnosticas(estado, b).length);
}

export function montarDiagnostica(estado, bimestre, rand = Math.random) {
  const itens = [];
  for (const { habilidade, questoes } of diagnosticas(estado, bimestre)) {
    for (const q of embaralhar(questoes, rand).slice(0, 2)) {
      itens.push({ questao_id: q.id, origem: 'diagnostica', habilidade, nivel: nivelDe(q) });
    }
  }
  return itens.length ? { itens, habilidade_atual: itens[0].habilidade, bimestre } : null;
}

// Por habilidade: { acertos, total } da diagnóstica (itens já respondidos: { habilidade, correta }).
export function resultadoDiagnostica(itens) {
  const r = new Map();
  for (const i of itens) {
    const x = r.get(i.habilidade) ?? { habilidade: i.habilidade, acertos: 0, total: 0 };
    x.total += 1;
    if (i.correta) x.acertos += 1;
    r.set(i.habilidade, x);
  }
  return [...r.values()];
}
