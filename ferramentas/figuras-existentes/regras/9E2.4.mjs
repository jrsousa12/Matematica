// Regras da 9E2.4 (probabilidade): molde "sorteio" (prévia aprovada em 21/12/2026, decisões 1A a 4A).
// Urna (até 20 bolas) e roleta (até 12 partes): os números saem do texto e o aluno conta na figura. Dado e moeda: a figura
// mostra as faces e o texto passa a falar "do dado da figura". Fica sem figura o que a figura entregaria (o espaço
// amostral de um dado só ou de uma moeda só), o que não é bola (canetas), bola numerada, quantidade desconhecida ("x"),
// roleta com mais de 12 partes e "uma moeda e um dado" (dois objetos diferentes). Só as "9E2.4_qNNN".
import { frases, candidatas } from './util.mjs';

const SINGULAR = { vermelha: 'vermelha', vermelhas: 'vermelha', azul: 'azul', azuis: 'azul', verde: 'verde', verdes: 'verde', amarela: 'amarela',
  amarelas: 'amarela', branca: 'branca', brancas: 'branca', preta: 'preta', pretas: 'preta' };
const PLURAL = { vermelha: 'vermelhas', azul: 'azuis', verde: 'verdes', amarela: 'amarelas', branca: 'brancas', preta: 'pretas' };
const RE_COR = Object.keys(SINGULAR).sort((a, b) => b.length - a.length).join('|');
const juntarE = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0]);
const fig = (dados) => ({ molde: 'sorteio', dados });

function urna(q) {
  const [setup, ...resto] = frases(q.enunciado);
  const m = setup.match(/^(?:Uma|Em uma) (caixa|urna|sacola) (?:tem|contém|há) (.+?)(?:, todas (?:do mesmo tamanho|iguais no tamanho))?\.$/);
  if (!m || !resto.length || !/bola/.test(m[2]) || /numerad|\bx\b/.test(m[2])) return null;
  const bolas = [...m[2].matchAll(new RegExp(`(\\d+) (?:bolas? )?(${RE_COR})\\b`, 'g'))].map((x) => ({ cor: SINGULAR[x[2]], quantidade: Number(x[1]) }));
  const total = bolas.reduce((a, b) => a + b.quantidade, 0);
  if (bolas.length < 2 || total > 20 || (m[2].match(/\d+/g) ?? []).length !== bolas.length) return null;
  return {
    enunciado: [`A ${m[1]} da figura tem bolas ${juntarE(bolas.map((b) => PLURAL[b.cor]))}, todas do mesmo tamanho.`, ...resto].join(' '),
    figura: fig({ objeto: 'urna', recipiente: m[1], bolas }),
  };
}

// Espalha as cores pela roleta (como numa roleta de verdade), sempre na mesma ordem para os mesmos dados.
export function espalhar(grupos) {
  return grupos.flatMap(([cor, k], g) => Array.from({ length: k }, (_, j) => ({ cor, chave: (j + 0.5) / k + g * 1e-6 })))
    .sort((a, b) => a.chave - b.chave).map((x) => x.cor);
}

function roleta(q) {
  const [setup, ...resto] = frases(q.enunciado);
  const m = setup.match(new RegExp(`^Uma roleta (?:tem|está dividida em) (?:<strong>)?(\\d+) (partes|setores) iguais(?:</strong>)?(?:, e (\\d+) delas são (${RE_COR})| numerados de 1 a \\d+)?\\.$`));
  if (!m || !resto.length || Number(m[1]) > 12) return null;
  const n = Number(m[1]), numeros = /numerados/.test(setup);
  const grupos = m[3] ? [[SINGULAR[m[4]], Number(m[3])], ['cinza', n - Number(m[3])]] : [['cinza', n]];
  return {
    enunciado: [`A roleta da figura ${numeros ? `está dividida em ${n} setores iguais, numerados de 1 a ${n}` : `tem ${n} ${m[2]} iguais`}.`, ...resto].join(' '),
    figura: fig({ objeto: 'roleta', setores: espalhar(grupos.filter(([, k]) => k > 0)), ...(numeros ? { numeros: true } : {}) }),
  };
}

// Dado e moeda: troca o objeto do texto pelo "da figura". [padrão, troca, objeto, quantidade]
const TROCAS = [
  [/Ao lançar um dado comum(?: de 6 faces)?(?: \(numeradas de 1 a 6\))?,/, 'Ao lançar o dado da figura,', 'dado', 1],
  [/^Um dado comum de 6 faces é lançado\./, 'O dado da figura é lançado.', 'dado', 1],
  [/ em um dado comum de 6 faces /, ' no dado da figura ', 'dado', 1],
  [/^Ao lançar <strong>dois dados comuns<\/strong> de 6 faces,/, 'Ao lançar os <strong>dois dados</strong> da figura,', 'dado', 2],
  [/^Dois dados comuns são lançados\./, 'Os dois dados da figura são lançados.', 'dado', 2],
  [/^Ao lançar <strong>duas moedas<\/strong> comuns simultaneamente,/, 'Ao lançar ao mesmo tempo as <strong>duas moedas</strong> da figura,', 'moeda', 2],
  [/^Duas moedas são lançadas\./, 'As duas moedas da figura são lançadas.', 'moeda', 2],
  [/^Três moedas são lançadas\./, 'As três moedas da figura são lançadas.', 'moeda', 3],
  [/do lançamento de duas moedas\?/, 'do lançamento das duas moedas da figura?', 'moeda', 2],
];

function objeto(q) {
  if (/espaço amostral do lançamento de (?:uma moeda|um dado)/.test(q.enunciado) || /moeda e um dado/.test(q.enunciado)) return null;
  const t = TROCAS.find(([re]) => re.test(q.enunciado));
  if (!t) return null;
  const [re, troca, obj, quantidade] = t;
  return { enunciado: q.enunciado.replace(re, troca), figura: fig({ objeto: obj, ...(quantidade > 1 ? { quantidade } : {}) }) };
}

export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of candidatas(questoes, '9E2.4')) {
    const r = urna(q) ?? roleta(q) ?? objeto(q);
    if (r) ajustes.push({ id: q.id, ...r }); else sem.push(q.id);
  }
  return { ajustes, sem };
}
