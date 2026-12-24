// Selos de conquista (refinamento, 24/12/2026): 5 áreas x 5 níveis = 25 selos. Funções puras, sem banco.
// Rodada perfeita: tudo certo numa missão, treino relâmpago ou simulado. Conta para cada área que teve pelo menos
// 5 questões na rodada (4 na missão da trilha adaptada, que só tem 5 questões e pode trazer 1 revisão de outra área:
// decisão do professor, 24/12/2026). Guardado na config "selos": { N: { perfeitas: 7, datas: ['2027-03-01', '2027-04-02'] }, ... };
// datas[0] é o dia do Bronze, datas[1] o da Prata, e assim por diante.

export const AREAS_SELOS = [
  { id: 'N', nome: 'Números', desenho: 'numeros' },
  { id: 'A', nome: 'Álgebra', desenho: 'algebra' },
  { id: 'G', nome: 'Geometria', desenho: 'geometria' },
  { id: 'M', nome: 'Grandezas e Medidas', desenho: 'medidas' },
  { id: 'E', nome: 'Probabilidade e Estatística', desenho: 'dados' }
];
export const NIVEIS_SELOS = [
  { nivel: 1, nome: 'Bronze', meta: 1 }, { nivel: 2, nome: 'Prata', meta: 5 }, { nivel: 3, nome: 'Ouro', meta: 15 },
  { nivel: 4, nome: 'Cristal', meta: 30 }, { nivel: 5, nome: 'Lendário', meta: 50 }
];
export const MINIMO_POR_AREA = 5;
export const MINIMO_ADAPTADA = 4;
export const TOTAL_SELOS = AREAS_SELOS.length * NIVEIS_SELOS.length;
const TIPOS = ['missao', 'mini_simulado', 'simulado_codigo'];

// '9G2.1' -> 'G'
export const areaDaHabilidade = (codigo) => AREAS_SELOS.find((a) => a.id === String(codigo)[1])?.id ?? null;
const ganhos = (perfeitas) => NIVEIS_SELOS.filter((n) => perfeitas >= n.meta).length;

// Aceita o que vier do banco ou de um arquivo e devolve só o que é válido (as 5 áreas, sempre).
export function normalizarSelos(dados) {
  return Object.fromEntries(AREAS_SELOS.map(({ id }) => {
    const n = Number(dados?.[id]?.perfeitas);
    const perfeitas = Number.isInteger(n) && n > 0 ? n : 0;
    const datas = Array.isArray(dados?.[id]?.datas) ? dados[id].datas : [];
    return [id, { perfeitas, datas: Array.from({ length: ganhos(perfeitas) }, (_, i) => (typeof datas[i] === 'string' ? datas[i] : null)) }];
  }));
}

// Áreas que ganham 1 rodada perfeita com esta sessão (lista vazia quando não conta).
export function areasPerfeitas({ tipo, relampago, itens = [] }, adaptada = false) {
  if (!(TIPOS.includes(tipo) || relampago) || !itens.length || itens.some((i) => !i.correta)) return [];
  const minimo = adaptada && tipo === 'missao' ? MINIMO_ADAPTADA : MINIMO_POR_AREA;
  return AREAS_SELOS.map((a) => a.id)
    .filter((id) => itens.filter((i) => areaDaHabilidade(i.habilidade) === id).length >= minimo);
}

// Devolve { selos, novos: [{ area, nivel }] }; selos é null quando a rodada não conta (nada a gravar).
export function contarRodada(dados, sessao, dia, adaptada = false) {
  const areas = areasPerfeitas(sessao, adaptada);
  if (!areas.length) return { selos: null, novos: [] };
  const selos = normalizarSelos(dados);
  const novos = [];
  for (const area of areas) {
    const s = selos[area];
    s.perfeitas += 1;
    if (ganhos(s.perfeitas) > s.datas.length) {
      s.datas.push(dia);
      novos.push({ area, nivel: s.datas.length });
    }
  }
  return { selos, novos };
}

// Para as telas: por área, os 5 níveis (ganho, data, quantas faltam) e o próximo.
export function resumoSelos(dados) {
  const selos = normalizarSelos(dados);
  const areas = AREAS_SELOS.map((a) => {
    const { perfeitas, datas } = selos[a.id];
    const niveis = NIVEIS_SELOS.map((n, i) => ({ ...n, ganho: i < datas.length, data: datas[i] ?? null, faltam: Math.max(0, n.meta - perfeitas) }));
    return { ...a, perfeitas, niveis, ganhos: datas.length, proximo: niveis.find((n) => !n.ganho) ?? null };
  });
  return { areas, ganhos: areas.reduce((t, a) => t + a.ganhos, 0), total: TOTAL_SELOS };
}
