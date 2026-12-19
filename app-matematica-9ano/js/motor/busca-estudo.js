// Busca "O que você quer rever?" da aba Estudar (repaginação P2c). Funções puras, sem tela nem banco.
// Procura em lições, colinhas, glossário, tabelas e extras; só o que já foi liberado (lições, colinhas e termos
// dos bimestres com habilidade aberta). Ignora acento e maiúscula; tudo local, sem internet.

import { normalizar } from './glossario.js';
import { agruparColinhas } from './colinhas.js';

export const TIPOS = { licao: 'Lição', colinha: 'Colinha', termo: 'Glossário', tabela: 'Tabela', extra: 'Extra' };
const ORDEM_TIPO = Object.keys(TIPOS);
const semTags = (t) => String(t ?? '').replace(/<[^>]*>/g, ' ');

// Itens pesquisáveis: { tipo, titulo, sub, href, nomes[] (contam como título), texto (o resto) }.
export function montarIndice({ habilidades = [], licoes = [], liberadas = [], termos = [], tabelas = [], extras = [] }) {
  const grupos = agruparColinhas({ habilidades, licoes, liberadas });
  const abertas = grupos.flatMap((g) => g.habilidades);
  const codigos = new Set(liberadas.map((l) => l.codigo));
  const bimestres = new Set(habilidades.filter((h) => codigos.has(h.codigo)).map((h) => h.bimestre));
  const itens = [];
  for (const h of abertas) {
    for (const l of h.licoes) {
      itens.push({ tipo: 'licao', titulo: l.titulo, sub: `${h.codigo} · ${h.titulo}`, href: `#/licao/${l.id}`, nomes: [l.titulo], texto: `${h.codigo} ${h.titulo}` });
    }
    itens.push({ tipo: 'colinha', titulo: h.titulo, sub: `Ficha-resumo · ${h.codigo}`, href: `#/ficha/${h.codigo}`,
      nomes: [h.titulo, h.codigo], texto: h.licoes.map((l) => l.titulo).join(' ') });
  }
  for (const t of termos) {
    if (!bimestres.has(t.bimestre)) continue;
    itens.push({ tipo: 'termo', titulo: t.termo, sub: semTags(t.definicao).replace(/\s+/g, ' ').trim(), href: `#/glossario/${t.id}`,
      nomes: [t.termo, ...(t.formas ?? [])], texto: semTags(t.definicao) });
  }
  for (const t of tabelas) itens.push({ tipo: 'tabela', titulo: t.nome, sub: 'Tabela para consultar', href: `#/tabelas/${t.id}`, nomes: [t.nome], texto: '' });
  for (const e of extras) itens.push({ tipo: 'extra', titulo: e.titulo, sub: e.secao, href: `#/extras/${e.aba}`, nomes: [e.titulo], texto: e.secao });
  return itens;
}

// Nota de um item para a consulta (menor = melhor); null quando alguma palavra não aparece.
function nota(item, palavras) {
  const nomes = item.nomes.map(normalizar);
  const tudo = `${nomes.join(' ')} ${normalizar(item.texto)}`;
  if (!palavras.every((p) => tudo.includes(p))) return null;
  const frase = palavras.join(' ');
  if (nomes.some((n) => n.startsWith(frase))) return 0;
  if (nomes.some((n) => n.split(/\s+/).some((w) => w.startsWith(palavras[0])))) return 1;
  if (palavras.every((p) => nomes.some((n) => n.includes(p)))) return 2;
  return 3;
}

// Resultados da consulta, os mais certeiros primeiro; consulta com menos de 2 letras não busca.
export function buscarEstudo(indice, consulta, max = 30) {
  const q = normalizar(consulta);
  if (q.length < 2) return [];
  const palavras = q.split(/\s+/).filter(Boolean);
  return indice.map((item, i) => ({ item, i, n: nota(item, palavras) }))
    .filter((r) => r.n !== null)
    .sort((a, b) => a.n - b.n || ORDEM_TIPO.indexOf(a.item.tipo) - ORDEM_TIPO.indexOf(b.item.tipo) || a.i - b.i)
    .slice(0, max).map((r) => r.item);
}
