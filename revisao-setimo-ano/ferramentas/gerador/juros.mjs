// Modelos de questão de juros simples, por nível. Usados por ferramentas/gerar-questoes.mjs.
// Nível 1: juros de 1 mês e compra parcelada. Nível 2: juros e montante em vários meses.
// Nível 3: achar a taxa, o tempo ou o capital.
import { sortear, escolher, num, reais, com, pct } from './base.mjs';

const TRES = ['multipla', 'vf', 'numero'];
const CAPITAIS = [100, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000];
const mes = com('mês', 'meses');
const quem = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Heitor', 'Iara', 'João'];
const aplicou = (r, C, i) => `${escolher(r, quem)} aplicou ${reais(C)} a juros simples de ${i}% ao mês.`;

function umMes(r) {
  const C = escolher(r, CAPITAIS), i = sortear(r, 1, 10), J = (C * i) / 100;
  return {
    contexto: aplicou(r, C, i), pergunta: 'Quanto rende de juros em 1 mês?', afirmar: (t) => `Em 1 mês, a aplicação rende ${t} de juros.`,
    valor: J, fmt: reais, prefixo: 'R$',
    erros: [
      { valor: C + J, motivo: `${reais(C + J)} é o montante (capital mais juros). A pergunta pede só os juros.` },
      { valor: C * i, motivo: `Esqueceu de dividir a taxa por 100: ${i}% é ${i}/100.` },
      { valor: i, motivo: `${i} é a taxa, não o valor dos juros. Falta calcular ${i}% de ${reais(C)}.` },
    ],
    explicacao: `J = ${num(C)} · ${i}/100 = ${num(J)}. Em 1 mês, rende ${reais(J)}.`, conta: `${C} × ${i}%`,
  };
}

const PRODUTOS = ['Um celular', 'Uma bicicleta', 'Uma geladeira', 'Um tênis', 'Uma televisão', 'Um videogame', 'Um fogão', 'Uma mochila'];
function parcelado(r) {
  const n = escolher(r, [2, 3, 4, 5, 6, 8, 10, 12]), base = sortear(r, 2, 30) * 10, extra = sortear(r, 1, 6) * (n > 5 ? 1 : 5);
  const V = base * n, p = base + extra, J = n * p - V;
  return {
    contexto: `${escolher(r, PRODUTOS)} custa ${reais(V)} à vista ou ${n} parcelas de ${reais(p)}.`,
    pergunta: 'Quantos reais de juros paga quem compra a prazo?', afirmar: (t) => `Quem compra a prazo paga ${t} de juros.`,
    valor: J, fmt: reais, prefixo: 'R$',
    erros: [
      { valor: n * p, motivo: `${reais(n * p)} é o total a prazo. Os juros são o que passa de ${reais(V)}.` },
      { valor: extra, motivo: `${reais(extra)} é a diferença em uma parcela só (${num(p)} − ${num(base)}). São ${n} parcelas.` },
      { valor: p, motivo: `${reais(p)} é o valor de uma parcela, não os juros.` },
    ],
    explicacao: `A prazo: ${n} · ${num(p)} = ${num(n * p)}. Juros: ${num(n * p)} − ${num(V)} = ${reais(J)}.`, conta: `${n} × ${p} - ${V}`,
  };
}

function variosMeses(montante) {
  return (r) => {
    const C = escolher(r, CAPITAIS), i = sortear(r, 1, 8), t = sortear(r, 2, 10), J1 = (C * i) / 100, J = J1 * t, M = C + J;
    const comum = { contexto: aplicou(r, C, i), fmt: reais, prefixo: 'R$' };
    if (!montante) {
      return { ...comum, pergunta: `Quanto rende de juros em ${mes(t)}?`, afirmar: (x) => `Em ${mes(t)}, a aplicação rende ${x} de juros.`, valor: J,
        erros: [
          { valor: J1, motivo: `${reais(J1)} é o juro de 1 mês. Foram ${t} meses.` },
          { valor: M, motivo: `${reais(M)} é o montante (capital mais juros). A pergunta pede só os juros.` },
          { valor: C * i * t, motivo: `Esqueceu de dividir a taxa por 100: ${i}% é ${i}/100.` },
        ],
        explicacao: `J = ${num(C)} · ${i}/100 · ${t} = ${num(J1)} · ${t} = ${reais(J)}.`, conta: `${C} × ${i}% × ${t}` };
    }
    return { ...comum, pergunta: `Qual é o montante depois de ${mes(t)}?`, afirmar: (x) => `Depois de ${mes(t)}, o montante é ${x}.`, valor: M,
      erros: [
        { valor: J, motivo: `${reais(J)} são só os juros. O montante é o capital mais os juros.` },
        { valor: C + J1, motivo: `${reais(C + J1)} é o montante de 1 mês só. Foram ${t} meses.` },
        { valor: C * t + J, motivo: `Multiplicou o capital pelos meses também; só os juros se repetem a cada mês.` },
      ],
      explicacao: `J = ${num(C)} · ${i}/100 · ${t} = ${num(J)}. M = ${num(C)} + ${num(J)} = ${reais(M)}.`, conta: `${C} + ${C} × ${i}% × ${t}` };
  };
}

function taxa(r) {
  if (r() < 0.5) {
    const V = escolher(r, [100, 200, 250, 400, 500, 800, 1000]), i = sortear(r, 2, 30), P = V + (V * i) / 100;
    return {
      contexto: `Um produto custa ${reais(V)} à vista ou ${reais(P)} a prazo.`, pergunta: 'Qual é a taxa de juros cobrada sobre o preço à vista?',
      afirmar: (t) => `A taxa de juros cobrada sobre o preço à vista é ${t}.`, valor: i, fmt: pct, porcento: true, unidade: '%',
      erros: [
        { valor: P - V, motivo: `${reais(P - V)} é o valor dos juros, não a porcentagem. Falta comparar com ${reais(V)}.` },
        { valor: (P * 100) / V, motivo: `${num((P * 100) / V)}% é o preço a prazo comparado ao à vista. Os juros são o que passa de 100%.` },
        { valor: ((P - V) * 100) / P, motivo: `Dividiu os juros pelo preço a prazo; a taxa é sobre o preço à vista.` },
      ],
      explicacao: `Juros: ${num(P)} − ${num(V)} = ${num(P - V)}. Taxa: ${num(P - V)}/${num(V)} = ${i}/100 = ${i}%.`, conta: `(${num(P)} - ${V}) ÷ ${V} × 100`,
    };
  }
  const C = escolher(r, CAPITAIS), i = sortear(r, 1, 8), t = sortear(r, 2, 6), J = (C * i * t) / 100;
  return {
    contexto: `Um capital de ${reais(C)}, aplicado a juros simples por ${mes(t)}, rendeu ${reais(J)} de juros.`, pergunta: 'Qual foi a taxa mensal?',
    afirmar: (x) => `A taxa mensal foi de ${x} ao mês.`, valor: i, fmt: pct, porcento: true, unidade: '% ao mês',
    erros: [
      { valor: i * t, motivo: `${i * t}% é a taxa do período todo. Falta dividir pelos ${t} meses.` },
      { valor: J / t, motivo: `${reais(J / t)} são os juros de 1 mês em reais, não a taxa. Falta comparar com ${reais(C)}.` },
      { valor: J, motivo: `${reais(J)} é o valor dos juros, não a porcentagem.` },
    ],
    explicacao: `Juros de 1 mês: ${num(J)} ÷ ${t} = ${num(J / t)}. Taxa: ${num(J / t)}/${num(C)} = ${i}/100 = ${i}%.`, conta: `${num(J)} ÷ ${t} ÷ ${C} × 100`,
  };
}

function tempo(r) {
  const C = escolher(r, CAPITAIS), i = sortear(r, 1, 8), t = sortear(r, 2, 12), J1 = (C * i) / 100, J = J1 * t;
  return {
    contexto: `${escolher(r, quem)} aplicou ${reais(C)} a juros simples de ${i}% ao mês e recebeu ${reais(J)} de juros.`, pergunta: 'Por quantos meses o dinheiro ficou aplicado?',
    afirmar: (x) => `O dinheiro ficou aplicado por ${x}.`, valor: t, fmt: mes, unidade: 'meses',
    erros: [
      { valor: J1, motivo: `${reais(J1)} são os juros de 1 mês. A pergunta é quantos meses.` },
      { valor: J / i, motivo: `Dividiu ${num(J)} por ${i}, mas ${i}% de ${reais(C)} são ${reais(J1)} por mês.` },
      { valor: i * t, motivo: `${i * t}% é a taxa do período todo, não o número de meses.` },
    ],
    explicacao: `Por mês: ${num(C)} · ${i}/100 = ${num(J1)}. Para chegar a ${num(J)}: ${num(J)} ÷ ${num(J1)} = ${mes(t)}.`, conta: `${num(J)} ÷ (${C} × ${i}%)`,
  };
}

function capital(r) {
  const C = escolher(r, CAPITAIS), i = sortear(r, 1, 8), t = sortear(r, 2, 6), J = (C * i * t) / 100;
  return {
    contexto: `Uma aplicação a juros simples de ${i}% ao mês rendeu ${reais(J)} de juros em ${mes(t)}.`, pergunta: 'Qual era o capital aplicado?',
    afirmar: (x) => `O capital aplicado era ${x}.`, valor: C, fmt: reais, prefixo: 'R$',
    erros: [
      { valor: (J * 100) / i, motivo: `Esqueceu os ${t} meses: ${reais((J * 100) / i)} renderia isso em 1 mês só.` },
      { valor: C + J, motivo: `${reais(C + J)} é o montante (capital mais juros), não o capital.` },
      { valor: (J * i * t) / 100, motivo: `Calculou juros sobre os juros. O caminho é o contrário: dividir.` },
    ],
    explicacao: `Juros de 1 mês: ${num(J)} ÷ ${t} = ${num(J / t)}. Isso é ${i}% do capital, então 1% é ${num(J / t / i)} e 100% é ${reais(C)}.`, conta: `${num(J)} ÷ ${t} ÷ ${i} × 100`,
  };
}

export const MODELOS = [
  { nivel: 1, tipos: TRES, criar: umMes },
  { nivel: 1, tipos: TRES, criar: parcelado },
  { nivel: 2, tipos: TRES, criar: variosMeses(false) },
  { nivel: 2, tipos: TRES, criar: variosMeses(true) },
  { nivel: 3, tipos: TRES, criar: taxa },
  { nivel: 3, tipos: TRES, criar: tempo },
  { nivel: 3, tipos: TRES, criar: capital },
];

// Associar: 4 aplicações com resultados diferentes (n1: 1 mês; n2: vários meses; n3: montante).
export function associar(r, nivel) {
  const itens = [];
  while (itens.length < 4) {
    const C = escolher(r, CAPITAIS), i = sortear(r, 1, 10), t = nivel === 1 ? 1 : sortear(r, 2, 6), J = (C * i * t) / 100;
    const v = nivel === 3 ? C + J : J;
    const esq = `${reais(C)} a ${i}% ao mês, por ${mes(t)}`;
    if (!Number.isInteger(v * 100) || itens.some((o) => o.v === v || o.esq === esq)) continue;
    itens.push({ esq, v, conta: nivel === 3 ? `${C} + ${C} × ${i}% × ${t}` : `${C} × ${i}% × ${t}`, passo: `${num(C)} · ${i}/100 · ${t} = ${num(J)}${nivel === 3 ? `, M = ${num(v)}` : ''}` });
  }
  return {
    nivel, tipo: 'associar',
    enunciado: `Ligue cada aplicação a juros simples ${nivel === 3 ? 'ao seu montante (capital mais juros)' : 'aos juros que ela rende'}.`,
    pares: itens.map((it) => [it.esq, reais(it.v)]), conta: itens.map((it) => it.conta),
    explicacao: `J = C · i/100 · t${nivel === 3 ? ' e M = C + J' : ''}. ${itens.map((it) => it.passo).join('; ')}.`,
  };
}
