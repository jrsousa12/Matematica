// Loja da porcentagem (F9.2, laboratório novo na L2): desconto, acréscimo e juros simples. p = { tipo, preco, taxa, meses }.
// Preço em reais inteiros e taxa inteira: preço x taxa já dá a mudança em centavos, sem arredondar. Funções puras.

import { entre, numero, plural, reais } from './lab-numeros.js';

export const TIPOS = [['desconto', 'Desconto'], ['acrescimo', 'Acréscimo'], ['juros', 'Juros']];
export const PRECO = { min: 10, max: 500, passo: 10 };
export const MESES = { min: 1, max: 12, passo: 1 };
export const limitesTaxa = (tipo) => (tipo === 'juros' ? { min: 1, max: 10, passo: 1 } : { min: 0, max: 100, passo: 5 });

// Trocar de tipo leva a taxa para o que cabe nele (juros de 1% a 10%, os outros de 5 em 5)
export function ajustar(p) {
  const t = limitesTaxa(p.tipo);
  return { ...p, preco: entre(p.preco, PRECO.min, PRECO.max), meses: entre(p.meses, MESES.min, MESES.max),
    taxa: entre(Math.round(p.taxa / t.passo) * t.passo, t.min, t.max) };
}

export const porMes = (p) => p.preco * p.taxa; // centavos
export const mudanca = (p) => porMes(p) * (p.tipo === 'juros' ? p.meses : 1); // centavos
export const final = (p) => p.preco * 100 + (p.tipo === 'desconto' ? -1 : 1) * mudanca(p); // centavos
export const porcentoFinal = (p) => final(p) / p.preco; // 75 = 75% do preço

// Faixa do desenho: quanto por cento ela mostra de ponta a ponta
export const escala = (tipo) => ({ desconto: 100, acrescimo: 200, juros: 220 })[tipo];

// Dedo na faixa: "alvo" é a porcentagem do preço debaixo do dedo. Nos juros o arrasto muda os meses.
export function aoArrastar(p, alvo) {
  if (p.tipo === 'juros') return ajustar({ ...p, meses: Math.round((alvo - 100) / p.taxa) });
  return ajustar({ ...p, taxa: p.tipo === 'desconto' ? 100 - alvo : alvo - 100 });
}

export function fraseMudou(p) {
  const valor = reais(mudanca(p));
  if (p.tipo === 'juros') return `${p.taxa}% de ${reais(p.preco * 100)} são ${reais(porMes(p))} por mês. Em ${plural(p.meses, 'mês', 'meses')}: ${valor} de juros.`;
  if (p.taxa === 0) return 'Com 0%, o preço não muda.';
  const total = porcentoFinal(p);
  if (total === 0) return 'Desconto de 100%: sai de graça.';
  return `${p.taxa}% de ${reais(p.preco * 100)} são ${valor}. ${p.tipo === 'desconto' ? 'Tirar' : 'Somar'} ${p.taxa}% é pagar ${total}% do preço: ${numero(total / 100)} × ${p.preco} = ${numero(final(p) / 100)}.`;
}

// mexe: o que o aluno pode mudar em cada desafio (o resto é dado do problema)
export const DESAFIOS = [
  { texto: 'Uma camiseta de R$ 80 vai sair por R$ 60. Ajuste o desconto.', mexe: ['taxa'],
    comeco: { tipo: 'desconto', preco: 80, taxa: 10, meses: 1 },
    ok: (p) => final(p) === 6000,
    certo: () => 'O desconto é de R$ 20, e 20 é um quarto de 80: 25%.',
    errado: (p) => `Com ${p.taxa}% de desconto, a camiseta sai por ${reais(final(p))}. Quanto R$ 20 representa de R$ 80?` },
  { texto: 'Um tênis de R$ 200 passou a custar R$ 230. Ajuste o acréscimo.', mexe: ['taxa'],
    comeco: { tipo: 'acrescimo', preco: 200, taxa: 30, meses: 1 },
    ok: (p) => final(p) === 23000,
    certo: () => 'Subiu R$ 30. 10% de 200 são 20 e 5% são 10: ao todo, 15%.',
    errado: (p) => `Com ${p.taxa}%, o tênis vai a ${reais(final(p))}. ${p.taxa === 30 ? 'R$ 30 é o aumento em reais, não em porcentagem.' : 'Comece por 10% de 200.'}` },
  { texto: 'Um empréstimo de R$ 500 cobra juros simples de 2% ao mês. Em quantos meses os juros chegam a R$ 60?', mexe: ['meses'],
    comeco: { tipo: 'juros', preco: 500, taxa: 2, meses: 1 },
    ok: (p) => mudanca(p) === 6000,
    certo: () => '2% de 500 são R$ 10 por mês. 60 ÷ 10 = 6 meses.',
    errado: (p) => `Em ${plural(p.meses, 'mês', 'meses')}, os juros somam ${reais(mudanca(p))}. Descubra quanto se paga de juros por mês.` }
];
