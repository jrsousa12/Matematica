// Dois celulares do mesmo aluno (Firebase N4): regras puras para juntar o que está neste celular com o que está na nuvem.
// Tabela aprovada pelo professor: materiais/plano-firebase.md, seção 5.1.
// O que se soma (XP, moedas, dicas, proteções e rodadas perfeitas) fica guardado por celular em "aparelhos". Cada celular
// só mexe na própria parte, e o total é a soma: receber duas vezes a mesma coisa nunca conta em dobro.
import { juntarDominios } from './juntar-dominio.js';
import { nivelPorXp } from './gamification.js';
import { AREAS_SELOS, NIVEIS_SELOS } from './selos.js';
import { normalizarLoja } from './loja.js';
import { TENTATIVAS } from './desafio.js';
import { juntarFeitos } from './conquistas-contagem.js';
import { juntarEnvios } from './abertas.js';
import { juntarAvisos } from './avisos.js';
import { juntarOlimpiadas } from './olimpiadas-envio.js';
import { juntarTreinos } from './contas-juntar.js';
import { registrarMissao } from './streak.js';

const AREAS = AREAS_SELOS.map((a) => a.id);
const CONTADORES = ['xp', 'moedas', 'dicas', 'protecoes', ...AREAS];
const LETRAS = 'abcdefghijkmnpqrstuvwxyz23456789';
const inteiro = (x) => Math.trunc(Number(x) || 0);
const cada = (f) => Object.fromEntries(CONTADORES.map((c) => [c, f(c)]));
const somar = (lista) => cada((c) => lista.reduce((t, x) => t + inteiro(x?.[c]), 0));
const ultima = (...datas) => datas.filter(Boolean).sort().at(-1) ?? null;
const primeira = (...datas) => datas.filter(Boolean).sort()[0] ?? null;

export const novoAparelho = () => [...crypto.getRandomValues(new Uint8Array(10))].map((b) => LETRAS[b % 32]).join('');

// Totais de um arquivo de exportação.
export const totais = (s) => ({ xp: inteiro(s.progresso.xp_total), moedas: inteiro(s.progresso.moedas),
  dicas: inteiro(s.loja?.dicas), protecoes: inteiro(s.loja?.protecoes),
  ...Object.fromEntries(AREAS.map((a) => [a, inteiro(s.selos?.[a]?.perfeitas)])) });

// A parte deste celular: o total menos o que veio dos outros.
const minhaParte = (local, outros) => { const t = totais(local); const o = somar(Object.values(outros)); return cada((c) => t[c] - o[c]); };

// Conta que vai para a nuvem. junta: { id, raiz, outros } deste celular.
export const contasParaEnviar = (local, junta) => ({ ...junta.outros, [junta.id]: minhaParte(local, junta.outros) });

// Separa a conta da nuvem na parte dos outros e na deste celular. Primeira vez que se encontram: se já há missões em comum,
// os dois vieram do mesmo arquivo, e deste celular só conta o que passa do que a nuvem já tem.
function acertarContas(local, nuvem, junta) {
  const contas = nuvem.nuvem?.aparelhos;
  const { [junta.id]: _meu, ...outros } = contas ?? { antes: totais(nuvem) };
  if (contas && junta.outros) return { outros, minha: minhaParte(local, junta.outros) };
  const naNuvem = new Set(nuvem.sessoes.map((s) => s.id));
  const novas = local.sessoes.filter((s) => !naNuvem.has(s.id));
  const aqui = totais(local);
  if (novas.length === local.sessoes.length) return { outros, minha: aqui };
  const la = somar(Object.values(outros));
  const minha = cada((c) => Math.max(0, aqui[c] - la[c]));
  minha.xp = Math.max(minha.xp, novas.reduce((t, s) => t + inteiro(s.xp_ganho), 0));
  return { outros, minha };
}

function unir(daqui, deLa) {
  const tem = new Set(daqui.map((x) => x.id));
  return [...daqui, ...deLa.filter((x) => !tem.has(x.id))];
}
const conjunto = (a, b) => [...new Set([...(a || []), ...(b || [])])];

// Dias seguidos: refaz a contagem com as missões dos dois. O número de um lado só vale se ele viu a última missão.
function juntarSequencia(local, nuvem, sessoes, { freeze, pausas }) {
  const dias = [...new Set(sessoes.filter((s) => s.tipo === 'missao' && s.total > 0).map((s) => String(s.data).slice(0, 10)))].sort();
  const refeita = dias.reduce((p, dia) => registrarMissao(p, dia, freeze, 0, pausas).progresso, { streak_atual: 0, dias_congelados: [] });
  const [a, b] = [local.progresso, nuvem.progresso];
  const fim = ultima(a.ultima_missao_data, b.ultima_missao_data, refeita.ultima_missao_data);
  const atual = Math.max(0, ...[a, b, refeita].filter((p) => p.ultima_missao_data === fim).map((p) => inteiro(p.streak_atual)));
  return { streak_atual: atual, ultima_missao_data: fim,
    streak_recorde: Math.max(atual, inteiro(refeita.streak_recorde), inteiro(a.streak_recorde), inteiro(b.streak_recorde)),
    dias_congelados: conjunto(conjunto(a.dias_congelados, nuvem.nuvem?.congelados), refeita.dias_congelados).sort() };
}

// Revisão: em cada item vale o lado que respondeu por último. novas: respostas que só a nuvem tinha.
function juntarRevisao(local, nuvem, novas) {
  const quando = (respostas, f) => ultima(...respostas.filter((r) => (f.tipo_item === 'habilidade' ? r.habilidade : r.questao_id) === f.item).map((r) => r.respondida_em));
  const daqui = new Map(local.revisao.map((f) => [f.item, f]));
  const deLa = new Map((nuvem.revisao || []).map((f) => [f.item, f]));
  return [...new Map([...deLa, ...daqui]).values()].map((f) => {
    const [aqui, la] = [quando(local.respostas, f), quando(novas, f)];
    if (la && (!aqui || Date.parse(la) > Date.parse(aqui))) return deLa.get(f.item);
    return aqui ? daqui.get(f.item) : daqui.get(f.item) ?? deLa.get(f.item);
  }).filter(Boolean);
}

function juntarConquistas(daqui, deLa) {
  const mapa = new Map(deLa.map((b) => [b.id, b]));
  for (const b of daqui) mapa.set(b.id, { ...b, conquistada_em: primeira(b.conquistada_em, mapa.get(b.id)?.conquistada_em) });
  return [...mapa.values()];
}

// As datas do Bronze ao Lendário: a mais antiga dos dois lados; selo que só a soma alcançou ganha a data de hoje.
function juntarSelos(a, b, soma, hoje) {
  return Object.fromEntries(AREAS.map((area) => {
    const perfeitas = Math.max(0, soma[area]);
    const niveis = NIVEIS_SELOS.filter((n) => perfeitas >= n.meta);
    return [area, { perfeitas, datas: niveis.map((_, i) => primeira(a?.[area]?.datas?.[i], b?.[area]?.datas?.[i]) ?? hoje) }];
  }));
}

function juntarLoja(daqui, deLa, soma) {
  const [a, b] = [normalizarLoja(daqui), normalizarLoja(deLa)];
  const nova = (a.gratis_em ?? '') >= (b.gratis_em ?? '') ? a : b;
  const mesmoDia = a.gratis_em === b.gratis_em;
  const compras = new Map([...b.compras, ...a.compras].map((c) => [`${c.item}|${c.em}`, c]));
  return { ...a, dicas: Math.max(0, soma.dicas), protecoes: Math.max(0, soma.protecoes), gratis_em: nova.gratis_em,
    dicas_gratis: mesmoDia ? Math.min(a.dicas_gratis, b.dicas_gratis) : nova.dicas_gratis,
    temas: conjunto(a.temas, b.temas), tema: a.tema ?? b.tema, avatares: conjunto(a.avatares, b.avatares), avatar: a.avatar ?? b.avatar,
    compras: [...compras.values()].sort((x, y) => String(x.em).localeCompare(String(y.em))) };
}

// Tentativas iguais dos dois lados contam uma vez; se passar do limite, ficam as melhores.
function juntarDesafios(daqui = [], deLa = []) {
  const mapa = new Map(deLa.map((d) => [d.codigo, d]));
  for (const d of daqui) {
    const sobra = [...(mapa.get(d.codigo)?.tentativas ?? [])];
    for (const t of d.tentativas) { const i = sobra.findIndex((x) => x.dia === t.dia && x.acertos === t.acertos && x.total === t.total); if (i >= 0) sobra.splice(i, 1); }
    const todas = [...d.tentativas, ...sobra].sort((x, y) => y.acertos / y.total - x.acertos / x.total).slice(0, TENTATIVAS);
    mapa.set(d.codigo, { ...d, tentativas: todas.sort((x, y) => x.dia.localeCompare(y.dia)) });
  }
  return [...mapa.values()];
}

const juntarTrofeus = (a = {}, b = {}) => Object.fromEntries(conjunto(Object.keys(a), Object.keys(b)).map((n) => [n, primeira(a[n], b[n])]));

// local e nuvem: arquivos de exportação (a nuvem só com os dias que chegaram). Da nuvem vem também nuvem.nuvem =
// { aparelhos, trofeus, congelados }; do celular, local.trofeus e progresso.dias_congelados.
// Devolve { arquivo, junta, chegou: { missoes, xp } }. Preferências, nome e sessão pela metade não passam por aqui.
export function juntar(local, nuvem, junta, { hoje, freeze = true, pausas = [] }) {
  const { outros, minha } = acertarContas(local, nuvem, junta);
  const soma = somar([...Object.values(outros), minha]);
  const sessoes = unir(local.sessoes, nuvem.sessoes);
  const respostas = unir(local.respostas, nuvem.respostas);
  const novas = respostas.slice(local.respostas.length);
  const xp = Math.max(0, soma.xp);
  const arquivo = { ...local, sessoes, respostas,
    perfil: { ...local.perfil, ra: nuvem.perfil.ra, criado_em: primeira(local.perfil.criado_em, nuvem.perfil.criado_em) },
    progresso: { ...local.progresso, ...juntarSequencia(local, nuvem, sessoes, { freeze, pausas }), xp_total: xp, nivel: nivelPorXp(xp),
      moedas: Math.max(0, soma.moedas), habilidade_atual: local.progresso.habilidade_atual ?? nuvem.progresso.habilidade_atual },
    liberacao: { ...local.liberacao, codigos: conjunto(local.liberacao.codigos, nuvem.liberacao?.codigos) },
    dominio_habilidade: juntarDominios(local.dominio_habilidade, nuvem.dominio_habilidade, respostas, sessoes),
    revisao: juntarRevisao(local, nuvem, novas),
    badges: juntarConquistas(local.badges, nuvem.badges),
    loja: juntarLoja(local.loja, nuvem.loja, soma),
    desafios: juntarDesafios(local.desafios, nuvem.desafios),
    selos: juntarSelos(local.selos, nuvem.selos, soma, hoje),
    bau: { cartas: conjunto(local.bau?.cartas, nuvem.bau?.cartas), acessorios: conjunto(local.bau?.acessorios, nuvem.bau?.acessorios) },
    acabamentos: { ...nuvem.acabamentos, ...local.acabamentos },
    abertas: juntarEnvios(local.abertas, nuvem.abertas),
    avisos: juntarAvisos(local.avisos, nuvem.avisos),
    olimpiadas: juntarOlimpiadas(local.olimpiadas, nuvem.olimpiadas),
    contas: juntarTreinos(local.contas, nuvem.contas),
    feitos: juntarFeitos(local.feitos, nuvem.feitos),
    trofeus: juntarTrofeus(local.trofeus, nuvem.nuvem?.trofeus) };
  return { arquivo, junta: { ...junta, outros }, chegou: { missoes: sessoes.length - local.sessoes.length, xp: Math.max(0, xp - inteiro(local.progresso.xp_total)) } };
}
