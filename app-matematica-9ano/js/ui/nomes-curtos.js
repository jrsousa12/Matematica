// Nomes curtos das habilidades para a trilha do Início (o nome completo segue na tela da habilidade).

export const NOMES_CURTOS = {
  '9N1.5': 'Quatro operações', '9N2.1': 'Problemas do dia a dia', '9N1.1': 'Número por extenso',
  '9N1.2': 'Compor decimais', '9N1.7': 'Frações e figuras', '9N1.8': 'Frações equivalentes',
  '9N1.9': 'Fração, decimal e %', '9N1.4': 'Comparar na reta', '9N2.3': 'Porcentagem',
  '9N1.11': 'Primos e divisores', '9N2.4': 'MMC e MDC', '9N1.3': 'Racionais e irracionais',
  '9N1.10': 'Fração geratriz', '9N1.6': 'Potências e raízes', '9M2.1': 'Medidas e unidades',
  '9A2.2': 'Valor da expressão', '9A1.4': 'Expressões iguais', '9A1.3': 'Sequências',
  '9A1.1': 'Equação do 1º grau', '9A1.2': 'Montar a equação', '9A2.3': 'Sistemas do 1º grau',
  '9A2.1': 'Proporção e escalas', '9N2.2': 'Contagem', '9E2.4': 'Probabilidade',
  '9E1.2': 'Tabelas e gráficos', '9E2.1': 'Problemas com gráficos', '9E1.5': 'Média, moda e mediana',
  '9E1.4': 'Ler média e amplitude', '9G1.9': 'Tipos de retas', '9G1.10': 'Paralelas e ângulos',
  '9G1.5': 'Ângulos do triângulo', '9G1.6': 'Triângulos e quadriláteros', '9G1.4': 'Polígonos regulares',
  '9G2.3': 'Ângulos e cevianas', '9M2.2': 'Perímetro', '9M2.3': 'Área',
  '9G1.7': 'Figuras semelhantes', '9G2.5': 'Problemas de semelhança', '9G2.6': 'Teorema de Tales',
  '9G2.4': 'Pitágoras', '9G1.8': 'Círculo e circunferência', '9G2.7': 'Problemas com círculos',
  '9G1.2': 'Prismas e pirâmides', '9G1.3': 'Planificações e vistas', '9M2.4': 'Volume',
  '9G2.8': 'Distância no plano', '9G1.1': 'Transformações', '9G2.1': 'Mapas e plantas',
  '9A1.5': 'Reta no plano', '9A1.8': 'Funções e gráficos', '9A2.5': 'Problemas de função afim',
  '9A1.6': 'Montar 2º grau', '9A1.7': 'Equação do 2º grau', '9A2.4': 'Problemas do 2º grau',
  '9G2.2': 'Construir figuras', '9E1.1': 'População e variáveis', '9E1.3': 'Para que pesquisar',
  '9E2.3': 'Passos da pesquisa', '9E2.2': 'Argumentar com dados'
};

export const nomeCurto = (codigo, titulo) => NOMES_CURTOS[codigo] || titulo;
