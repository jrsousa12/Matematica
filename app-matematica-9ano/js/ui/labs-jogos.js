// Lista dos 12 laboratórios (F9.1 a F9.12), reformados nas partes L1 a L6. Cada um tem a tela em js/ui/labs/<arquivo> e as
// contas em js/motor/lab-*.js. habilidade e licao (com idLicao quando não é a primeira da habilidade) dão o caminho da lição.

export const LABS = [
  { id: 'pizza', cod: 'F9.1', titulo: 'Pizza das frações', sub: 'Frações e equivalência',
    habilidade: '9N1.8', licao: 'Frações equivalentes', carregar: () => import('./labs/pizza.js') },
  { id: 'porcentagem', cod: 'F9.2', titulo: 'Loja da porcentagem', sub: 'Descontos, acréscimos e juros',
    habilidade: '9N2.3', licao: 'Porcentagem básica', carregar: () => import('./labs/porcentagem.js') },
  { id: 'mercadinho', cod: 'F9.3', titulo: 'Mercadinho', sub: 'Orçamento e as quatro operações',
    habilidade: '9N2.1', licao: 'Problemas com as quatro operações', carregar: () => import('./labs/mercadinho.js') },
  { id: 'medidas', cod: 'F9.4', titulo: 'Lab de medidas', sub: 'Conversões e notação científica',
    habilidade: '9M2.1', licao: 'Medidas e conversão de unidades', carregar: () => import('./labs/medidas.js') },
  { id: 'cartesiano', cod: 'F9.5', titulo: 'Plano cartesiano', sub: 'Ponto médio e distância',
    habilidade: '9G2.8', licao: 'Ponto médio e distância', carregar: () => import('./labs/cartesiano.js') },
  { id: 'equacao', cod: 'F9.6', titulo: 'Equação passo a passo', sub: '1º e 2º grau',
    habilidade: '9A1.1', licao: 'Resolver equação do 1º grau', carregar: () => import('./labs/equacao.js') },
  { id: 'espaco', cod: 'F9.7', titulo: 'Espaço amostral', sub: 'Resultados possíveis e probabilidade',
    habilidade: '9E2.4', licao: 'Espaço amostral e probabilidade', idLicao: '9E2.4_l02', carregar: () => import('./labs/espaco.js') },
  { id: 'sorte', cod: 'F9.8', titulo: 'Simulador de sorte', sub: 'Cara ou coroa na prática',
    habilidade: '9E2.4', licao: 'Probabilidade', carregar: () => import('./labs/sorte.js') },
  { id: 'funcao', cod: 'F9.9', titulo: 'Gráfico de função', sub: 'Reta e parábola',
    habilidade: '9A1.8', licao: 'Função afim e quadrática', carregar: () => import('./labs/funcao.js') },
  { id: 'queme', cod: 'F9.10', titulo: 'Quem é este?', sub: 'Gráfico em pedaço ampliado',
    habilidade: '9A1.8', licao: 'Função afim e quadrática', carregar: () => import('./labs/queme.js') },
  { id: 'sequencia', cod: 'F9.11', titulo: 'Pitágoras em ordem', sub: 'Quadrados dos lados e demonstração',
    habilidade: '9G2.4', licao: 'Pitágoras e relações métricas', carregar: () => import('./labs/sequencia.js') },
  { id: 'barras', cod: 'F9.12', titulo: 'Barras e reta numérica', sub: 'Média, mediana e moda',
    habilidade: '9E1.5', licao: 'Calcular média, moda e mediana', carregar: () => import('./labs/barras.js') }
];
