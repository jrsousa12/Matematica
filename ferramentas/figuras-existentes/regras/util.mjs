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

// Troca de figura (a de hoje mostra a resposta): { id: figura } vira ajustes; o enunciado não muda.
export const trocasManuais = (questoes, trocas) => ({ sem: [],
  ajustes: questoes.filter((q) => q.ativa && trocas[q.id]).map((q) => ({ id: q.id, figura: trocas[q.id] })) });

// Figuras prontas para as listas escritas à mão.
export const tab = (titulo, cabecalho, linhas, descricao) => ({ molde: 'tabela', dados: { titulo, cabecalho, linhas }, descricao });
export const reta = (inicio, fim, passo, pontos, descricao, extra = {}) => ({ molde: 'reta_numerica',
  dados: { inicio, fim, passo, ...extra, pontos: Object.entries(pontos).map(([rotulo, valor]) => ({ valor, rotulo })) }, descricao });
export const barra = (pintadas, partes, descricao) => ({ molde: 'fracao_barra', dados: { partes, pintadas }, descricao });
// Duas barras, uma embaixo da outra: cada uma é [rótulo, partes pintadas, partes].
export const barras = ([r1, p1, n1], [r2, p2, n2], descricao) => ({ molde: 'lado_a_lado', dados: { empilhado: true, rotuloEsquerda: r1, rotuloDireita: r2,
  esquerda: { molde: 'fracao_barra', dados: { partes: n1, pintadas: p1 } }, direita: { molde: 'fracao_barra', dados: { partes: n2, pintadas: p2 } } }, descricao });
// Coluna de valores a preencher pelo aluno: cada linha termina com "?".
export const paraPreencher = (titulo, cabecalho, linhas, descricao) => tab(titulo, cabecalho, linhas.map((l) => [...l, ...Array(cabecalho.length - l.length).fill('?')]), descricao);
// Triângulo só com rótulos: "lados" é o desenho [AB, BC, CA] e não precisa ser a medida pedida.
export const triangulo = (lados, rotulosLados, descricao) => ({ molde: 'triangulo', dados: { lados, nomes: [], rotulosLados }, descricao });
// Ripas em escala na malha, uma embaixo da outra, todas começando na mesma linha: [comprimento, rótulo].
export const ripas = (lista, descricao) => { const linhas = lista.length * 2 + 1;
  return { molde: 'malha_quadriculada', dados: { colunas: Math.max(...lista.map(([n]) => n)) + 2, linhas,
    figuras: lista.map(([n, rotulo], i) => { const y = linhas - 2 - i * 2; return { pontos: [[1, y], [1 + n, y], [1 + n, y + 1], [1, y + 1]], rotulo }; }) }, descricao }; };
// Quadrado com a área escrita dentro e o lado embaixo ("u" = unidade qualquer, nas equações sem medida).
export const quadrado = (medida, lado, descricao, unidade = 'u') => ({ molde: 'raizes', dados: { itens: [{ tipo: 'quadrado', medida, unidade, lado }] }, descricao });
export const balanca = (esquerda, direita, descricao) => ({ molde: 'balanca', dados: { esquerda, direita }, descricao });
