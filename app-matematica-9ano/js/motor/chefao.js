// Chefão do bimestre (F5.6) e Troféus por bimestre (F7.8).
// 15 questões contra o chefão do bimestre; vence com 12 acertos (ou 80% proporcional).

export const TROFEUS_BIMESTRE = [
  { bimestre: 1, nome: 'Guardião dos Números', sub: '1º Bimestre' },
  { bimestre: 2, nome: 'Mestre da Álgebra', sub: '2º Bimestre' },
  { bimestre: 3, nome: 'Arquiteto das Formas', sub: '3º Bimestre' },
  { bimestre: 4, nome: 'Oráculo dos Dados', sub: '4º Bimestre' }
];

export const QUESTOES_CHEFAO = 15;
export const ACERTOS_VITORIA = 12;

export function metaVitoriaChefao(total) {
  if (total >= QUESTOES_CHEFAO) return ACERTOS_VITORIA;
  return Math.max(1, Math.ceil(total * 0.8));
}

export function avaliarChefao(acertos, total) {
  const meta = metaVitoriaChefao(total);
  return { venceu: acertos >= meta, meta, acertos, total };
}

// Embaralhamento determinístico leve para variar a ordem sem travar testes.
function misturar(lista) {
  const arr = [...lista];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (i * 7 + arr.length) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Monta o desafio do chefão de um bimestre: até 15 questões, priorizando variedade entre habilidades e níveis médio/difícil.
export function montarChefao(estado, bimestre) {
  const habsBim = new Set(estado.habilidades.filter((h) => h.bimestre === bimestre).map((h) => h.codigo));
  const liberadas = new Set(estado.liberadas.map((l) => l.codigo));
  const pool = estado.questoes.filter((q) =>
    habsBim.has(q.habilidade) && liberadas.has(q.habilidade) && q.uso !== 'diagnostica' && q.ativa !== false);
  if (!pool.length) return null;

  const peso = { dificil: 0, media: 1, facil: 2 };
  const porHab = new Map();
  misturar(pool).sort((a, b) => (peso[a.dificuldade] ?? 1) - (peso[b.dificuldade] ?? 1))
    .forEach((q) => {
      if (!porHab.has(q.habilidade)) porHab.set(q.habilidade, []);
      porHab.get(q.habilidade).push(q);
    });

  const escolhidas = [];
  const filas = [...porHab.values()];
  while (escolhidas.length < QUESTOES_CHEFAO && filas.some((f) => f.length)) {
    for (const f of filas) {
      if (f.length && escolhidas.length < QUESTOES_CHEFAO) escolhidas.push(f.shift());
    }
  }
  return {
    habilidade_atual: null,
    bimestre,
    itens: escolhidas.map((q) => ({
      questao_id: q.id,
      habilidade: q.habilidade,
      nivel: q.dificuldade,
      origem: 'chefao'
    }))
  };
}

// Lista os bimestres cujo chefão está liberado (há pelo menos 5 questões liberadas no bimestre) e ainda sem troféu.
export function chefoesDisponiveis(estado, trofeus = {}) {
  return [1, 2, 3, 4].filter((b) => {
    if (trofeus[b]) return false;
    const plano = montarChefao(estado, b);
    return Boolean(plano && plano.itens.length >= 5);
  });
}

export function listaTrofeus(trofeus = {}) {
  return TROFEUS_BIMESTRE.map((t) => ({
    ...t,
    conquistado: Boolean(trofeus[t.bimestre]),
    data: trofeus[t.bimestre] || null
  }));
}
