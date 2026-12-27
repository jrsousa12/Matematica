// Baú (P5c): prêmio ao fim de cada missão da trilha (baú pequeno) e ao fechar as 3 missões do dia (baú grande).
// Regras puras, sem tela nem banco. O sorteio usa a data, o aluno e qual baú é: abrir de novo dá o mesmo prêmio.
// Acessório do astronauta (24/12/2026, decisão do professor): só no grande, 1 em 10, sem repetir.
// Decisões do plano (todas A): carta só sai se ainda não tirada e, quando
// acabam, vira moedas (o mesmo vale para o escudo quando o estoque está cheio). P5d (decisão 1 A do professor): a
// figurinha saiu do baú (continua prêmio de habilidade dominada); o peso dela virou moedas.

import { embaralhar } from './embaralhar.js';
import { ITENS, normalizarLoja } from './loja.js';

export const PEQUENOS_POR_DIA = 3;
export const TROCA = 25; // moedas no lugar de um item que acabou
const MAX_ESCUDOS = ITENS.find((i) => i.id === 'protecao').maximo;

// Pesos do item de cada baú (em 20 partes). O pequeno quase sempre dá só moedas; no grande, "moedas" é o lugar
// da antiga figurinha: em vez de um item, +TROCA moedas. Carta (27/12/2026, opção A do professor): nunca no pequeno e
// 1 em 20 no grande, para a coleção de 19 durar o ano; as metas ficam em js/data/cartas.json.
export const TABELA = {
  pequeno: { moedas: [5, 15], itens: { nada: 18, escudo: 2 } },
  grande: { moedas: [20, 40], itens: { carta: 1, moedas: 12, escudo: 5, acessorio: 2 } }
};

const LISTA = { carta: 'cartas', acessorio: 'acessorios' }; // prêmio que se coleciona -> lista do que falta

// Sorteador do baú: números entre 0 e 1, sempre os mesmos para a mesma semente.
function numeros(semente) {
  const ordem = embaralhar([...Array(100).keys()], semente);
  let i = 0;
  return () => ordem[(i++) % 100] / 100;
}

// n vai de 0 a 0,99, então o alvo sempre cai dentro de algum peso.
function escolher(pesos, n) {
  const lista = Object.entries(pesos);
  let alvo = n * lista.reduce((t, [, p]) => t + p, 0);
  return lista.find(([, p]) => (alvo -= p) < 0)[0];
}

// tipo: 'pequeno' | 'grande'; chave: qual baú do dia ('pequeno-1', 'pequeno-2'..., 'grande').
// faltam: { cartas e acessorios: [ids ainda não tirados], escudos: quantos o aluno tem }.
// Devolve { tipo, moedas, item: null | { tipo: 'escudo' } | { tipo: 'carta' | 'acessorio', id }, trocado }.
export function sortearBau(tipo, { dia, semente = '', chave = tipo, faltam = {} } = {}) {
  const regra = TABELA[tipo];
  if (!regra) throw new Error(`Baú desconhecido: ${tipo}`);
  const prox = numeros(`bau|${dia}|${semente}|${chave}`);
  const [min, max] = regra.moedas;
  let moedas = min + Math.floor(prox() * (max - min + 1));
  const sorteado = escolher(regra.itens, prox());
  let item = null;
  let trocado = false;
  if (sorteado === 'escudo') {
    if ((faltam.escudos || 0) < MAX_ESCUDOS) item = { tipo: 'escudo' }; else trocado = true;
  } else if (LISTA[sorteado]) {
    const lista = faltam[LISTA[sorteado]] || [];
    if (lista.length) item = { tipo: sorteado, id: lista[Math.floor(prox() * lista.length)] }; else trocado = true;
  }
  if (trocado || sorteado === 'moedas') moedas += TROCA;
  return { tipo, moedas, item, trocado };
}

// Baús de hoje: quantos pequenos já abriu e se abriu o grande. De outro dia, começa do zero.
export const bausDoDia = (guardado, dia) =>
  (guardado && guardado.dia === dia ? guardado : { dia, pequenos: 0, grande: false });

// { ok, chave } : pequeno até PEQUENOS_POR_DIA por dia; grande uma vez, só com as missões do dia cumpridas.
export function podeAbrir(baus, tipo, { todasCumpridas = false } = {}) {
  if (tipo === 'pequeno') {
    const ok = baus.pequenos < PEQUENOS_POR_DIA;
    return { ok, chave: ok ? `pequeno-${baus.pequenos + 1}` : null };
  }
  const ok = tipo === 'grande' && !baus.grande && todasCumpridas;
  return { ok, chave: ok ? 'grande' : null };
}

// Baús esperando para abrir (P5d), na ordem: um pequeno por missão da trilha feita hoje (até PEQUENOS_POR_DIA) e o
// grande quando as missões do dia estão cumpridas. trilhas = missões da trilha feitas hoje; todas = progresso().todas.
export function pendentes(baus, { trilhas = 0, todas = false } = {}) {
  const pequenos = Math.max(0, Math.min(trilhas, PEQUENOS_POR_DIA) - baus.pequenos);
  return [...Array(pequenos).fill('pequeno'), ...(todas && !baus.grande ? ['grande'] : [])];
}

// Marca o baú como aberto (não altera o objeto recebido).
export const marcarAberto = (baus, tipo) =>
  (tipo === 'grande' ? { ...baus, grande: true } : { ...baus, pequenos: baus.pequenos + 1 });

// Soma o prêmio às moedas e ao estoque de escudos. Carta e acessório voltam em "ganhou" para quem guarda a coleção.
export function aplicarPremio(premio, progresso = {}, loja = {}) {
  const l = normalizarLoja(loja);
  if (premio.item?.tipo === 'escudo') l.protecoes = Math.min(MAX_ESCUDOS, l.protecoes + 1);
  const ganhou = premio.item && premio.item.tipo !== 'escudo' ? premio.item : null;
  return { progresso: { ...progresso, moedas: (progresso.moedas || 0) + premio.moedas }, loja: l, ganhou };
}
