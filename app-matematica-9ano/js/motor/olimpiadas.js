// Olimpíadas (B2, B3 e C1): OBMEP e OLITEF. Provas, temas, treino por tema e simulado. Funções puras.
// As questões ficam em js/data/2027/olimpiadas.json, fora do banco de questões: não entram em missão, simulado ou desafio comum.
// Formato da OBMEP (1ª fase, nível 2): 20 questões, 2h30. OLITEF: regulamento de 2025 (6.1 a 6.6), nível 2: 20 questões em 1h40,
// na ordem educação financeira básica, renda fixa e renda variável, valendo 3, 4 ou 5 pontos (74 no total).

export const DIFICULDADES = ['facil', 'media', 'dificil'];
export const PROVAS = {
  obmep: { id: 'obmep', nome: 'OBMEP', completo: 'Olimpíada Brasileira de Matemática das Escolas Públicas', minutos: 150, partes: [''],
    pontos: { facil: 1, media: 1, dificil: 1 }, site: 'obmep.org.br',
    sobre: 'Raciocínio e problemas para pensar, sem fórmula decorada.',
    temas: [{ id: 'contagem', nome: 'Contagem' }, { id: 'logica', nome: 'Lógica e padrões' }, { id: 'numeros', nome: 'Números e divisibilidade' },
      { id: 'geometria', nome: 'Geometria e áreas' }, { id: 'fracoes', nome: 'Frações e proporção' }] },
  olitef: { id: 'olitef', nome: 'OLITEF', completo: 'Olimpíada do Tesouro Direto de Educação Financeira', minutos: 100, partes: ['basica', 'fixa', 'variavel'],
    pontos: { facil: 3, media: 4, dificil: 5 }, site: 'olitef.com.br',
    sobre: 'Dinheiro no dia a dia: gastar bem, guardar e investir.',
    temas: [{ id: 'orcamento', nome: 'Orçamento' }, { id: 'consumo', nome: 'Consumo e preços' }, { id: 'porcentagem', nome: 'Porcentagem e juros' },
      { id: 'poupar', nome: 'Poupar e investir' }, { id: 'riscos', nome: 'Tesouro Direto, riscos e golpes' }] }
};
export const CADERNOS = [1, 2];
export const SO_TREINO = 3; // "caderno" das questões extras: aparecem no treino por tema e em nenhum simulado
export const POR_SIMULADO = 20;
export const MOEDAS_TEMA = 10; // uma vez por tema, quando todas estiverem certas
export const MOEDAS_SIMULADO = 20; // uma vez por simulado, ao entregar

const ordem = (prova) => (a, b) => (PROVAS[prova].partes.indexOf(a.parte ?? '') - PROVAS[prova].partes.indexOf(b.parte ?? ''))
  || (DIFICULDADES.indexOf(a.dificuldade) - DIFICULDADES.indexOf(b.dificuldade)) || a.id.localeCompare(b.id);

export const doTema = (lista, prova, tema) => lista.filter((q) => q.prova === prova && q.tema === tema)
  .sort((a, b) => DIFICULDADES.indexOf(a.dificuldade) - DIFICULDADES.indexOf(b.dificuldade) || a.id.localeCompare(b.id));
export const doSimulado = (lista, prova, caderno) => lista.filter((q) => q.prova === prova && q.caderno === caderno).sort(ordem(prova));
export const pontosDe = (q) => PROVAS[q.prova].pontos[q.dificuldade];

// Treino em rodadas de 10: 5 fáceis, 3 médias e 2 difíceis das que ele ainda não acertou (com todas certas, do tema inteiro).
// Em cada nível as nunca erradas vêm antes; se um nível não tem o bastante, os outros completam a rodada.
export const RODADA = [5, 3, 2];
export const POR_RODADA = 10;
export function idsDoTreino(questoes, certas, erradas = {}) {
  const faltam = questoes.filter((q) => !certas[q.id]);
  const fila = [...(faltam.length ? faltam : questoes)].sort((a, b) => Number(!!erradas[a.id]) - Number(!!erradas[b.id]));
  const nivel = (q) => DIFICULDADES.indexOf(q.dificuldade);
  const rodada = DIFICULDADES.flatMap((d, i) => fila.filter((q) => q.dificuldade === d).slice(0, RODADA[i]));
  rodada.push(...fila.filter((q) => !rodada.includes(q)).slice(0, POR_RODADA - rodada.length));
  return rodada.sort((a, b) => nivel(a) - nivel(b)).map((q) => q.id);
}
export const quantasCertas = (questoes, certas) => questoes.filter((q) => certas[q.id]).length;

// respostas: { id: letra }. Questão sem resposta conta como em branco (as duas provas não descontam ponto por erro).
export function corrigirSimulado(questoes, respostas) {
  const soma = (l) => l.reduce((t, q) => t + pontosDe(q), 0), certas = questoes.filter((q) => respostas[q.id] === q.correta);
  const temas = PROVAS[questoes[0].prova].temas.map(({ id, nome }) => {
    const l = questoes.filter((q) => q.tema === id);
    return { id, nome, acertos: l.filter((q) => certas.includes(q)).length, total: l.length };
  });
  return { acertos: certas.length, total: questoes.length, pontos: soma(certas), maximo: soma(questoes), emBranco: questoes.filter((q) => !respostas[q.id]).length, temas };
}

const dois = (n) => String(n).padStart(2, '0');
// 5025000 → "1:23:45". Arredonda para cima, para só chegar a zero quando o tempo acabou.
export function textoRelogio(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 3600)}:${dois(Math.floor(s / 60) % 60)}:${dois(s % 60)}`;
}
export const textoDuracao = (minutos) => (minutos % 60 ? `${Math.floor(minutos / 60)}h${dois(minutos % 60)}` : `${minutos / 60}h`);
