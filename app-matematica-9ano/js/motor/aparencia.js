// Aparência do astronauta (P4c): 5 tons de pele e 4 cores de cabelo escolhidos pelo aluno (cadastro, passo 3, e Configurações).
// Função pura: o que fica guardado é só o id de cada cor; o desenho recebe as cores como variáveis de CSS (css/aparencia.css).
// As cores padrão (pele morena, cabelo preto) são as do próprio desenho do Gemini.

import { acessorio } from './acessorios.js';

export const PELES = [
  { id: 'p1', cor: '#f3d2b3', nome: 'Pele muito clara' },
  { id: 'p2', cor: '#e0a878', nome: 'Pele clara' },
  { id: 'p3', cor: '#a8683f', nome: 'Pele morena' },
  { id: 'p4', cor: '#7a4a2b', nome: 'Pele marrom' },
  { id: 'p5', cor: '#4a2c1a', nome: 'Pele escura' }
];
export const CABELOS = [
  { id: 'c1', cor: '#1a0f05', nome: 'Cabelo preto' },
  { id: 'c2', cor: '#523720', nome: 'Cabelo castanho' },
  { id: 'c3', cor: '#d9a441', nome: 'Cabelo loiro' },
  { id: 'c4', cor: '#b5482a', nome: 'Cabelo ruivo' }
];
export const APARENCIA_PADRAO = { pele: 'p3', cabelo: 'c1', acessorio: null };

// Qualquer coisa guardada (ou digitada) vira uma aparência válida: id desconhecido volta ao padrão.
export function normalizarAparencia(a) {
  const pele = PELES.some((p) => p.id === a?.pele) ? a.pele : APARENCIA_PADRAO.pele;
  const cabelo = CABELOS.some((c) => c.id === a?.cabelo) ? a.cabelo : APARENCIA_PADRAO.cabelo;
  return { pele, cabelo, acessorio: acessorio(a?.acessorio)?.id ?? null }; // acessorio: o que está em uso (ou nenhum)
}

export function coresDaAparencia(a) {
  const n = normalizarAparencia(a);
  return { pele: PELES.find((p) => p.id === n.pele).cor, cabelo: CABELOS.find((c) => c.id === n.cabelo).cor };
}

// Texto para o atributo style do astronauta.
export function estiloDaAparencia(a) {
  const c = coresDaAparencia(a);
  return `--pele:${c.pele};--cabelo:${c.cabelo}`;
}
