// Peças comuns das regras de figura por habilidade.
// Divide o enunciado em frases (o ponto de "R$ 2.000,00" não separa, porque não é seguido de espaço e maiúscula).
export const frases = (t) => t.split(/(?<=[.?])\s+(?=[A-ZÁÉÍÓÚ(])/);

// Tipos de questão que ganham tabela por regra (os tipos novos ficam de fora).
export const TIPOS_COM_REGRA = ['multipla_escolha', 'numerica', 'verdadeiro_falso'];

// Questões da própria habilidade ("<hab>_qNNN") ainda sem figura. As antigas ("b10_q04") só entram com { migradas: true }
// (25/12/2026): a figura e o enunciado delas ficam guardados quando a migração roda de novo ("juntar", em conteudo/migracao.mjs).
export const candidatas = (questoes, hab, { migradas = false } = {}) => questoes.filter((q) => q.ativa && !q.figura && !q.imagem
  && (q.id.startsWith(`${hab}_q`) || (migradas && /^b\d{2}_q\d{2}$/.test(q.id))) && TIPOS_COM_REGRA.includes(q.tipo));

// Junta a lista escrita à mão { id: { enunciado, figura } } com as candidatas: { ajustes, sem } (sem = ficaram sem regra).
export function ajustesManuais(questoes, hab, manuais) {
  const lista = candidatas(questoes, hab, { migradas: true });
  return { ajustes: lista.filter((q) => manuais[q.id]).map((q) => ({ id: q.id, ...manuais[q.id] })), sem: lista.filter((q) => !manuais[q.id]).map((q) => q.id) };
}

// Figuras prontas para as listas escritas à mão.
export const tab = (titulo, cabecalho, linhas, descricao) => ({ molde: 'tabela', dados: { titulo, cabecalho, linhas }, descricao });
export const reta = (inicio, fim, passo, pontos, descricao, extra = {}) => ({ molde: 'reta_numerica',
  dados: { inicio, fim, passo, ...extra, pontos: Object.entries(pontos).map(([rotulo, valor]) => ({ valor, rotulo })) }, descricao });
export const barra = (pintadas, partes, descricao) => ({ molde: 'fracao_barra', dados: { partes, pintadas }, descricao });
// Duas barras, uma embaixo da outra: cada uma é [rótulo, partes pintadas, partes].
export const barras = ([r1, p1, n1], [r2, p2, n2], descricao) => ({ molde: 'lado_a_lado', dados: { empilhado: true, rotuloEsquerda: r1, rotuloDireita: r2,
  esquerda: { molde: 'fracao_barra', dados: { partes: n1, pintadas: p1 } }, direita: { molde: 'fracao_barra', dados: { partes: n2, pintadas: p2 } } }, descricao });
