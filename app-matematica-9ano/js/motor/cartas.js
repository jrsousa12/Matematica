// Cartas colecionáveis de matemáticos e matemáticas (F7.6) + Ranking no aparelho (F7.4).

export const CARTAS = [
  { id: 'c01', nome: 'Pitágoras', epoca: 'c. 570 a.C.', meta: 5, tema: 'Geometria', fato: 'O teorema a² + b² = c² já era usado na Babilônia, mas sua escola o formalizou.' },
  { id: 'c02', nome: 'Euclides', epoca: 'c. 300 a.C.', meta: 15, tema: 'Geometria', fato: 'Escreveu "Os Elementos", base da geometria ensinada por mais de dois milênios.' },
  { id: 'c03', nome: 'Hipátia de Alexandria', epoca: 'c. 360–415', meta: 25, tema: 'Álgebra', fato: 'Primeira matemática documentada da história; comentou obras sobre equações e cônicas.' },
  { id: 'c04', nome: 'Al-Khwarizmi', epoca: 'c. 780–850', meta: 35, tema: 'Álgebra', fato: 'Seu livro sobre equações deu origem à palavra "álgebra", e seu nome, a "algoritmo".' },
  { id: 'c05', nome: 'Bhaskara II', epoca: '1114–1185', meta: 50, tema: 'Álgebra', fato: 'Sistematizou métodos para resolver equações do 2º grau na Índia medieval.' },
  { id: 'c06', nome: 'Leonhard Euler', epoca: '1707–1783', meta: 65, tema: 'Funções', fato: 'Popularizou a notação f(x) para funções e o símbolo π para a razão da circunferência.' },
  { id: 'c07', nome: 'Carl F. Gauss', epoca: '1777–1855', meta: 80, tema: 'Números', fato: 'Aos 10 anos somou de 1 a 100 em segundos percebendo pares que somavam 101.' },
  { id: 'c08', nome: 'Ada Lovelace', epoca: '1815–1852', meta: 95, tema: 'Lógica', fato: 'Escreveu o primeiro algoritmo pensado para ser executado por uma máquina.' },
  { id: 'c09', nome: 'Sofia Kovalevskaya', epoca: '1850–1891', meta: 110, tema: 'Análise', fato: 'Primeira mulher a obter doutorado em matemática moderna na Europa.' },
  { id: 'c10', nome: 'Emmy Noether', epoca: '1882–1935', meta: 130, tema: 'Álgebra', fato: 'Revolucionou a álgebra abstrata e ligou simetrias matemáticas às leis da física.' },
  { id: 'c11', nome: 'Katherine Johnson', epoca: '1918–2020', meta: 150, tema: 'Cálculos', fato: 'Calculou trajetórias orbitais da NASA essenciais para o pouso na Lua.' },
  { id: 'c12', nome: 'Maryam Mirzakhani', epoca: '1977–2017', meta: 175, tema: 'Geometria', fato: 'Primeira mulher a conquistar a Medalha Fields, o maior prêmio da matemática.' }
];

export function cartasDesbloqueadas(totalAcertos = 0) {
  return CARTAS.map((c) => ({ ...c, ganha: totalAcertos >= c.meta }));
}

// F7.4: melhores marcas do aluno neste aparelho.
export function rankingAparelho(sessoes = [], progresso = {}, recordeRelampago = null) {
  const topXp = [...sessoes].sort((a, b) => (b.xp_ganho || 0) - (a.xp_ganho || 0)).slice(0, 5);
  const melhorPct = [...sessoes]
    .filter((s) => s.total >= 5)
    .map((s) => ({ ...s, pct: Math.round((s.acertos / s.total) * 100) }))
    .sort((a, b) => b.pct - a.pct || b.total - a.total)
    .slice(0, 3);
  return {
    xpTotal: progresso.xp_total || 0,
    maiorSequencia: progresso.streak_recorde || 0,
    recordeRelampago: recordeRelampago?.acertos || 0,
    topXp,
    melhorPct
  };
}
