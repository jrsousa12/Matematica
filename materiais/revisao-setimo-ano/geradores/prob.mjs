// Modelos de questão de espaço amostral e probabilidade, por nível. Usados por ferramentas/gerar-questoes.mjs.
// Nível 1: dado e roleta (fração), urna com 2 cores (%). Nível 2: sorteios em %, urna com 3 cores, contagem a × b.
// Nível 3: eventos compostos, duas moedas, roleta com 3 cores, contagem a × b × c.
import { sortear, escolher, embaralhar, num, com, pct, fr, fmtFr } from './base.mjs';

const TRES = ['multipla', 'vf', 'numero'];
const FRACAO = ['multipla', 'vf'];
const CORES = [['azul', 'azuis'], ['vermelha', 'vermelhas'], ['verde', 'verdes'], ['amarela', 'amarelas'], ['branca', 'brancas'], ['preta', 'pretas']];
const cor = (n, c) => `${n} ${n === 1 ? c[0] : c[1]}`;
const bolas = (n, c) => `${n} ${n === 1 ? `bola ${c[0]}` : `bolas ${c[1]}`}`;
const lista = (xs) => `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`;

const SIMPLES = [
  ['sair um número par', [2, 4, 6]], ['sair um número ímpar', [1, 3, 5]], ['sair um número maior que 4', [5, 6]], ['sair um número menor que 3', [1, 2]],
  ['sair um múltiplo de 3', [3, 6]], ['sair um número primo', [2, 3, 5]], ['sair um número maior que 1', [2, 3, 4, 5, 6]], ['sair um divisor de 6', [1, 2, 3, 6]],
  ['sair o número 5', [5]], ['sair um número menor que 5', [1, 2, 3, 4]], ['sair um número maior que 2', [3, 4, 5, 6]], ['sair o número 1', [1]],
];
const COMPOSTOS = [
  ['sair um número par e maior que 3', [4, 6]], ['sair um número ímpar e maior que 2', [3, 5]], ['sair um número par ou maior que 4', [2, 4, 5, 6]],
  ['sair um número primo e par', [2]], ['sair um número primo ou par', [2, 3, 4, 5, 6]], ['sair um múltiplo de 2 ou de 3', [2, 3, 4, 6]],
  ['sair um número ímpar ou múltiplo de 3', [1, 3, 5, 6]], ['sair um número ímpar e menor que 4', [1, 3]], ['não sair o número 6', [1, 2, 3, 4, 5]],
  ['sair um número primo e maior que 2', [3, 5]], ['sair um número par e menor que 5', [2, 4]], ['sair um múltiplo de 3 ou o número 1', [1, 3, 6]],
];

// Fração favoráveis/possíveis com os erros típicos.
function fracao({ contexto, evento, f, k, fav, possiveis }) {
  const p = fr(f, k);
  return {
    contexto, pergunta: `Qual é a probabilidade de ${evento}?`, afirmar: (t) => `A probabilidade de ${evento} é ${t}.`, valor: p, fmt: fmtFr,
    erros: [
      { valor: fr(k - f, k), motivo: `${fmtFr(fr(k - f, k))} é a chance de isso NÃO acontecer.` },
      ...(f < k - f ? [{ valor: { n: f, d: k - f }, motivo: `Dividiu os favoráveis pelos desfavoráveis. O denominador é o total de resultados: ${k}.` }] : []),
      ...(f > 1 ? [{ valor: fr(f - 1, k), motivo: `Esqueceu um dos resultados favoráveis: são ${f} (${fav}).` }] : []),
      { valor: fr(1, k), motivo: `${fmtFr(fr(1, k))} é a chance de um resultado só, mas há ${f} favoráveis.` },
      { valor: { n: k, d: f }, motivo: 'Inverteu a fração: possíveis sobre favoráveis. A probabilidade nunca passa de 1.' },
    ],
    explicacao: `Possíveis: ${possiveis}. Favoráveis: ${fav} (${f}). p = ${f}/${k}${p.d !== k ? ` = ${fmtFr(p)}` : ''}.`,
    conta: `${f} ÷ ${k}`,
  };
}
const dado = (eventos) => (r) => {
  const [evento, fav] = escolher(r, eventos);
  return fracao({ contexto: 'Um dado comum de 6 faces é lançado.', evento, f: fav.length, k: 6, fav: fav.join(', '), possiveis: '6 (de 1 a 6)' });
};
function roleta(r) {
  const k = escolher(r, [4, 5, 8, 10, 12]), f = sortear(r, 1, k - 1), c = escolher(r, CORES);
  return fracao({ contexto: `Uma roleta tem ${k} partes iguais, e ${f === 1 ? `1 delas é ${c[0]}` : `${f} delas são ${c[1]}`}.`, evento: `parar numa parte ${c[0]}`, f, k, fav: `as partes ${c[1]}`, possiveis: `${k} partes` });
}
function urna3(r) {
  const [c1, c2, c3] = embaralhar(r, CORES), a = sortear(r, 1, 6), b = sortear(r, 1, 6), c = sortear(r, 1, 6), T = a + b + c;
  return fracao({ contexto: `Uma caixa tem ${bolas(a, c1)}, ${bolas(b, c2)} e ${bolas(c, c3)}, todas do mesmo tamanho. Uma bola é sorteada.`,
    evento: `a bola NÃO ser ${c3[0]}`, f: a + b, k: T, fav: `as ${c1[1]} e as ${c2[1]}`, possiveis: `${a} + ${b} + ${c} = ${T} bolas` });
}

// Porcentagem: favoráveis/total · 100.
function emPorcento({ contexto, evento, f, T, quant, outro }) {
  const p = (f / T) * 100;
  return {
    contexto, pergunta: `Qual é a probabilidade, em porcentagem, de ${evento}?`, afirmar: (t) => `A probabilidade de ${evento} é ${t}.`,
    valor: p, fmt: pct, porcento: true, unidade: '%',
    erros: [
      { valor: f, motivo: `${f} é a quantidade (${quant}), não a porcentagem. Falta dividir por ${T}.` },
      { valor: 100 - p, motivo: `${num(100 - p)}% é a chance de ${outro}.` },
      ...(f < T - f ? [{ valor: (f / (T - f)) * 100, motivo: `Dividiu por ${T - f}, mas o denominador é o total: ${T}.` }] : []),
      { valor: 100 / T, motivo: `${num(100 / T)}% é a chance de um resultado só, mas há ${f} favoráveis.` },
    ],
    explicacao: `p = ${f}/${T} = ${num(p / 100)} = ${num(p)}%.`, conta: `${f} ÷ ${T} × 100`,
  };
}
function urna2(r) {
  const T = escolher(r, [4, 5, 10, 20, 25, 50]), a = sortear(r, 1, T - 1), [c1, c2] = embaralhar(r, CORES);
  return emPorcento({ contexto: `Uma urna tem ${bolas(a, c1)} e ${bolas(T - a, c2)}, todas iguais no tamanho. Uma bola é sorteada.`,
    evento: `sair uma bola ${c1[0]}`, f: a, T, quant: `bolas ${c1[1]}`, outro: `sair uma bola ${c2[0]}` });
}
function sorteio(r) {
  const T = escolher(r, [20, 25, 40, 50]), f = sortear(r, 1, T - 1);
  if (r() < 0.5) {
    return emPorcento({ contexto: `Numa turma de ${T} alunos, ${f} são meninas. Um aluno é sorteado.`, evento: 'ser sorteada uma menina', f, T, quant: 'meninas', outro: 'ser sorteado um menino' });
  }
  const nome = escolher(r, ['Lia', 'Caio', 'Rita', 'Davi', 'Nina', 'Theo']);
  return emPorcento({ contexto: `Uma rifa tem ${T} números e ${nome} comprou ${f} deles.`, evento: `${nome} ganhar`, f, T, quant: 'números comprados', outro: `${nome} não ganhar` });
}
function roleta3(r) {
  const k = escolher(r, [4, 5, 10, 20, 25]), a = sortear(r, 1, k - 2), b = sortear(r, 1, k - a - 1), [c1, c2] = embaralhar(r, CORES.slice(0, 4)), f = k - a - b, p = (f / k) * 100;
  return {
    contexto: `Uma roleta tem ${k} partes iguais: ${cor(a, c1)}, ${cor(b, c2)} e o resto brancas.`, pergunta: 'Qual é a probabilidade, em porcentagem, de parar numa parte branca?',
    afirmar: (t) => `A probabilidade de parar numa parte branca é ${t}.`, valor: p, fmt: pct, porcento: true, unidade: '%',
    erros: [
      { valor: ((a + b) / k) * 100, motivo: `${num(((a + b) / k) * 100)}% é a chance de parar numa parte colorida.` },
      { valor: ((k - a) / k) * 100, motivo: `Tirou só as ${c1[1]}; as ${c2[1]} também não são brancas.` },
      { valor: f, motivo: `${f} é o número de partes brancas, não a porcentagem.` },
    ],
    explicacao: `Brancas: ${k} − ${a} − ${b} = ${f}. p = ${f}/${k} = ${num(p)}%.`, conta: `(${k} - ${a} - ${b}) ÷ ${k} × 100`,
  };
}

// Contagem do espaço amostral.
const ESCOLHAS = [
  ['sabores de sorvete', 'coberturas', 'Escolhendo um sabor e uma cobertura, quantos sorvetes diferentes dá para montar?', 'sorvetes', 'dá para montar'],
  ['camisetas', 'bermudas', 'Usando uma camiseta e uma bermuda, de quantas maneiras diferentes dá para se vestir?', 'maneiras', 'dá para se vestir de'],
  ['tipos de pão', 'recheios', 'Escolhendo um pão e um recheio, quantos lanches diferentes dá para fazer?', 'lanches', 'dá para fazer'],
];
const TRIO = ['camisetas', 'bermudas', 'Usando uma camiseta, uma bermuda e um boné, de quantas maneiras diferentes dá para se vestir?', 'maneiras', 'dá para se vestir de'];
function combinar(tres) {
  return (r) => {
    const [i1, i2, pergunta, unidade, verbo] = tres ? TRIO : escolher(r, ESCOLHAS), a = sortear(r, 2, 6), b = sortear(r, 2, 6), c = sortear(r, 2, 4), v = tres ? a * b * c : a * b;
    return {
      contexto: `Uma loja oferece ${a} ${i1}${tres ? ',' : ' e'} ${b} ${i2}${tres ? ` e ${c} bonés` : ''}.`, pergunta,
      afirmar: (t) => `Ao todo, ${verbo} ${t}.`, valor: v, fmt: com(unidade.slice(0, -1), unidade), unidade,
      erros: tres ? [
        { valor: a + b + c, motivo: 'Somou, mas cada escolha combina com todas as outras: multiplica.' },
        { valor: a * b, motivo: `Esqueceu os ${c} bonés: ${a * b} combinações vezes ${c}.` },
        { valor: a * b + c, motivo: `Somou os bonés no fim; cada uma das ${a * b} combinações vale para cada um dos ${c} bonés.` },
      ] : [
        { valor: a + b, motivo: 'Somou, mas cada escolha de um combina com todas as do outro: multiplica.' },
        { valor: a * b * 2, motivo: 'Contou cada combinação duas vezes.' },
        { valor: Math.max(a, b), motivo: `Contou só um dos grupos; cada um combina com os ${Math.min(a, b)} do outro.` },
      ],
      explicacao: `Princípio multiplicativo: ${a} · ${b}${tres ? ` · ${c}` : ''} = ${v}.`, conta: tres ? `${a} × ${b} × ${c}` : `${a} × ${b}`,
    };
  };
}
// Experimentos fixos: [contexto, pergunta, afirmar, resposta, erros, explicação].
const FIXOS = {
  2: [['Duas moedas são lançadas.', 'Quantos resultados tem o espaço amostral?', 'O espaço amostral tem', 4, [[2, 'Contou só cara e coroa de uma moeda.'], [3, 'Cara-coroa e coroa-cara são resultados diferentes.'], [8, '8 é o número de resultados de três moedas.']], '{cara-cara, cara-coroa, coroa-cara, coroa-coroa}: 2 · 2 = 4.', '2 × 2'],
    ['Uma moeda e um dado comum são lançados juntos.', 'Quantos resultados tem o espaço amostral?', 'O espaço amostral tem', 12, [[8, 'Somou 2 + 6, mas cada lado da moeda combina com as 6 faces.'], [6, 'Contou só as faces do dado.'], [2, 'Contou só os lados da moeda.']], 'Princípio multiplicativo: 2 · 6 = 12.', '2 × 6']],
  3: [['Três moedas são lançadas.', 'Quantos resultados tem o espaço amostral?', 'O espaço amostral tem', 8, [[6, 'Somou 2 + 2 + 2, mas os resultados se multiplicam.'], [4, '4 é o número de resultados de duas moedas.'], [3, 'Contou só as quantidades de caras (0, 1, 2 ou 3), não a ordem.']], '2 · 2 · 2 = 8.', '2 × 2 × 2'],
    ['Dois dados comuns são lançados.', 'Quantos resultados tem o espaço amostral?', 'O espaço amostral tem', 36, [[12, 'Somou 6 + 6, mas cada face de um combina com as 6 do outro.'], [11, '11 é o número de somas possíveis (de 2 a 12), não de resultados.'], [6, 'Contou só um dado.']], '6 · 6 = 36.', '6 × 6']],
};
const fixo = (nivel) => (r) => {
  const [contexto, pergunta, afirma, v, erros, explicacao, conta] = escolher(r, FIXOS[nivel]);
  return { contexto, pergunta, afirmar: (t) => `${afirma} ${t}.`, valor: v, fmt: com('resultado', 'resultados'), unidade: 'resultados',
    erros: erros.map(([valor, motivo]) => ({ valor, motivo })), explicacao, conta };
};
const MOEDAS = [['sair cara nas duas', 1, [[{ n: 1, d: 2 }, '1/2 é a chance de cara em uma moeda só.'], [{ n: 1, d: 3 }, 'São 4 resultados, não 3: cara-coroa e coroa-cara contam separado.'], [{ n: 3, d: 4 }, '3/4 é a chance de NÃO sair cara nas duas.']], '{cara-cara}'],
  ['sair pelo menos uma cara', 3, [[{ n: 1, d: 2 }, 'Contou só cara-coroa e coroa-cara; cara-cara também tem cara.'], [{ n: 2, d: 3 }, 'São 4 resultados, não 3: cara-coroa e coroa-cara contam separado.'], [{ n: 1, d: 4 }, '1/4 é a chance de não sair nenhuma cara.']], '{cara-cara, cara-coroa, coroa-cara}'],
  ['sair uma cara e uma coroa', 2, [[{ n: 1, d: 4 }, 'Contou só cara-coroa; coroa-cara também serve.'], [{ n: 1, d: 3 }, 'São 4 resultados, não 3: cara-coroa e coroa-cara contam separado.'], [{ n: 3, d: 4 }, 'Contou também cara-cara, que não tem coroa.']], '{cara-coroa, coroa-cara}']];
function moedas(r) {
  const [evento, f, erros, fav] = escolher(r, MOEDAS);
  return { contexto: 'Duas moedas são lançadas.', pergunta: `Qual é a probabilidade de ${evento}?`, afirmar: (t) => `A probabilidade de ${evento} é ${t}.`,
    valor: fr(f, 4), fmt: fmtFr, erros: erros.map(([valor, motivo]) => ({ valor, motivo })),
    explicacao: `Possíveis: 4 (cara-cara, cara-coroa, coroa-cara, coroa-coroa). Favoráveis: ${fav}. p = ${f}/4${f === 2 ? ' = 1/2' : ''}.`, conta: `${f} ÷ 4` };
}

export const MODELOS = [
  { nivel: 1, tipos: FRACAO, criar: dado(SIMPLES) }, { nivel: 1, tipos: FRACAO, criar: roleta }, { nivel: 1, tipos: TRES, criar: urna2 },
  { nivel: 2, tipos: TRES, criar: sorteio }, { nivel: 2, tipos: FRACAO, criar: urna3 }, { nivel: 2, tipos: TRES, criar: combinar(false) }, { nivel: 2, tipos: TRES, criar: fixo(2) },
  { nivel: 3, tipos: FRACAO, criar: dado(COMPOSTOS) }, { nivel: 3, tipos: FRACAO, criar: moedas }, { nivel: 3, tipos: TRES, criar: roleta3 },
  { nivel: 3, tipos: TRES, criar: combinar(true) }, { nivel: 3, tipos: TRES, criar: fixo(3) },
];

// Associar: n1 eventos do dado → fração; n2 cores de uma urna → fração; n3 cores de uma roleta → porcentagem.
export function associar(r, nivel) {
  if (nivel === 1) {
    const itens = [];
    for (const [evento, fav] of embaralhar(r, SIMPLES)) if (itens.length < 4 && !itens.some((o) => o[1].length === fav.length)) itens.push([evento, fav]);
    return { nivel, tipo: 'associar', enunciado: 'Um dado comum de 6 faces é lançado. Ligue cada evento à sua probabilidade.',
      pares: itens.map(([e, f]) => [e, fmtFr(fr(f.length, 6))]), conta: itens.map(([, f]) => `${f.length} ÷ 6`),
      explicacao: `Conte os favoráveis e divida por 6: ${itens.map(([e, f]) => `${f.join(', ')} → ${f.length}/6`).join('; ')}.` };
  }
  const T = nivel === 2 ? null : escolher(r, [10, 20, 25]);
  const qs = embaralhar(r, nivel === 2 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4);
  const tot = qs.reduce((s, x) => s + x, 0);
  if (T && tot >= T) return associar(r, nivel);
  const cores = embaralhar(r, CORES).slice(0, T ? 5 : 4);
  const total = T ?? tot;
  const itens = qs.map((n, i) => (T ? cor : bolas)(n, cores[i])).concat(T ? [cor(T - tot, cores[4])] : []);
  return { nivel, tipo: 'associar',
    enunciado: T ? `Uma roleta tem ${T} partes iguais: ${lista(itens)}. Ligue cada cor à probabilidade, em porcentagem.` : `Uma urna tem ${lista(itens)}, todas iguais no tamanho. Ligue cada cor à probabilidade de ser sorteada.`,
    pares: qs.map((n, i) => [cores[i][0], T ? `${num((n / T) * 100)}%` : fmtFr(fr(n, total))]), conta: qs.map((n) => `${n} ÷ ${total}`),
    explicacao: `Divida a quantidade de cada cor pelo total (${total})${T ? ' e passe para porcentagem' : ''}: ${qs.map((n, i) => `${cores[i][0]} ${n}/${total}${T ? ` = ${num((n / T) * 100)}%` : ''}`).join('; ')}.` };
}
