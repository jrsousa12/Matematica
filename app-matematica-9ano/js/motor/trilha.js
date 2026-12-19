// Trilha da Início (P3d): regras puras, sem tela. Cada habilidade é uma bolinha num caminho em S.
// Entra o que resumoMapa() devolve (bimestres, habilidade atual) e sai a lista de seções e bolinhas pronta para desenhar.

import { estadoEstrela } from './ceu.js';

export const AMPLITUDE_S = 80; // px de afastamento do centro no celular (a tela reduz em telas estreitas)
const CICLO = 8; // bolinhas para o S completar uma volta

// Deslocamento horizontal da bolinha i: 0, 57, 80, 57, 0, -57, -80, -57, 0...
export const deslocamento = (i, amplitude = AMPLITUDE_S) => Math.round(Math.sin((i * 2 * Math.PI) / CICLO) * amplitude) || 0;

// O nome fica do lado de dentro da curva: bolinha à direita do centro, nome à esquerda.
export const ladoDoNome = (x) => (x > 0 ? 'esquerda' : 'direita');

const ESTADOS = { apagada: 'fechada', contorno: 'aberta', brilhando: 'pratica', acesa: 'feito', ouro: 'ouro' };

// Estado da bolinha: fechada, aberta, pratica, feito, ouro e agora (a habilidade de agora).
export const estadoDoNo = (h, agoraCodigo) => (h.codigo === agoraCodigo ? 'agora' : ESTADOS[estadoEstrela(h)]);

// A habilidade de agora: a atual do aluno, se estiver aberta; senão a primeira aberta ainda não dominada do bimestre
// em foco; senão a primeira aberta. Sem nenhuma aberta, não há bolinha de agora.
function escolherAgora(bimestres, atual) {
  const todas = bimestres.flatMap((b) => b.habilidades);
  const dela = atual && todas.find((h) => h.codigo === atual.codigo);
  if (dela?.aberta) return dela.codigo;
  const abertas = todas.filter((h) => h.aberta);
  return (abertas.find((h) => !['acesa', 'ouro'].includes(estadoEstrela(h))) || abertas[0])?.codigo ?? null;
}

// Bimestre em foco: o da habilidade de agora; sem ela, o primeiro bimestre.
function bimestreEmFoco(bimestres, agoraCodigo) {
  const dele = agoraCodigo && bimestres.find((b) => b.habilidades.some((h) => h.codigo === agoraCodigo));
  return (dele || bimestres[0])?.numero ?? null;
}

// bimestres: resumoMapa().bimestres; atual: resumoHome().habilidade (ou null); opcoes.chefoes: bimestres com chefão liberado; opcoes.trofeus: bimestres com o troféu já conquistado;
// opcoes.abreEm: { [bimestre]: 'dd/mm' } com a data de abertura dos bimestres fechados.
export function montarTrilha(bimestres, atual, { chefoes = [], trofeus = [], abreEm = {} } = {}) {
  const agora = escolherAgora(bimestres, atual);
  const foco = bimestreEmFoco(bimestres, agora);
  const secoes = bimestres.map((b) => {
    const nos = b.habilidades.map((h, i) => {
      const x = deslocamento(i);
      return { tipo: 'habilidade', codigo: h.codigo, titulo: h.titulo, estado: estadoDoNo(h, agora), x, lado: ladoDoNome(x),
        medalha: h.medalha || null, percentual: h.percentual ?? 0 };
    });
    const x = deslocamento(nos.length);
    nos.push({ tipo: 'chefao', bimestre: b.numero, estado: trofeus.includes(b.numero) ? 'chefao_feito' : chefoes.includes(b.numero) ? 'chefao' : 'chefao_fechado', x, lado: ladoDoNome(x) });
    const feitas = nos.filter((n) => ['feito', 'ouro'].includes(n.estado)).length;
    const abertas = b.habilidades.filter((h) => h.aberta).length;
    return { numero: b.numero, posicao: b.numero === foco ? 'atual' : b.numero < foco ? 'anterior' : 'proximo',
      recolhida: b.numero !== foco, feitas, total: b.habilidades.length, abertas,
      fechada: abertas === 0, abreEm: abertas === 0 ? abreEm[b.numero] ?? null : null, nos };
  });
  return { agora, foco, secoes };
}
