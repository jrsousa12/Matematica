// Modelos de questão de regra de três, por nível. Usados por ferramentas/gerar-questoes.mjs.
// Nível 1: direta com valor unitário inteiro. Nível 2: direta com unitário quebrado e inversa (achar o tempo).
// Nível 3: direta com decimais e inversa ao contrário (achar quantos são necessários).
import { sortear, escolher, num, reais, com } from './base.mjs';

const TRES = ['multipla', 'vf', 'numero'];
const qtd = (n, x) => `${n} ${n === 1 ? x[0] : x[1]}`;
const arred = (v) => Math.round(v * 100) / 100;

// Diretas: a de X correspondem a T de Y. u = faixa do valor de 1 X; passos = arredondamento por nível (null: não usa).
const DIRETAS = [
  { x: ['caderno', 'cadernos'], fmt: reais, prefixo: 'R$', u: [3, 15], passos: [1, 0.5, 0.25],
    dado: (a, T) => `${a} cadernos iguais custam ${reais(T)}.`, perg: (b) => `Quanto custam ${b} cadernos?`, afirma: (b, t) => `Então ${b} cadernos custam ${t}.` },
  { x: ['picolé', 'picolés'], fmt: reais, prefixo: 'R$', u: [2, 7], passos: [1, 0.5, 0.25],
    dado: (a, T) => `Numa sorveteria, ${a} picolés custam ${reais(T)}.`, perg: (b) => `Quanto custam ${b} picolés?`, afirma: (b, t) => `Então ${b} picolés custam ${t}.` },
  { x: ['balde', 'baldes'], fmt: com('minuto', 'minutos'), unidade: 'minutos', u: [2, 8], passos: [1, 0.5, null],
    dado: (a, T) => `Uma torneira enche ${a} baldes iguais em ${num(T)} minutos.`, perg: (b) => `Em quantos minutos ela enche ${b} baldes?`, afirma: (b, t) => `Então ela enche ${b} baldes em ${t}.` },
  { x: ['litro', 'litros'], fmt: com('km', 'km'), unidade: 'km', u: [8, 15], passos: [1, 0.5, 0.25],
    dado: (a, T) => `Com ${a} litros de gasolina, um carro percorre ${num(T)} km.`, perg: (b) => `Quantos km ele percorre com ${b} litros, nas mesmas condições?`, afirma: (b, t) => `Então, com ${b} litros, ele percorre ${t}.` },
  { x: ['bolo', 'bolos'], fmt: com('ovo', 'ovos'), unidade: 'ovos', u: [2, 5], passos: [1, null, null],
    dado: (a, T) => `Para fazer ${a} bolos iguais, uma confeiteira usa ${num(T)} ovos.`, perg: (b) => `Quantos ovos ela usa para fazer ${b} bolos?`, afirma: (b, t) => `Então, para ${b} bolos, ela usa ${t}.` },
  { x: ['hora', 'horas'], fmt: com('peça', 'peças'), unidade: 'peças', u: [10, 40], passos: [1, 0.5, null],
    dado: (a, T) => `Uma máquina produz ${num(T)} peças em ${a} horas.`, perg: (b) => `Quantas peças ela produz em ${b} horas, no mesmo ritmo?`, afirma: (b, t) => `Então, em ${b} horas, ela produz ${t}.` },
  { x: ['pessoa', 'pessoas'], fmt: com('kg', 'kg'), unidade: 'kg', u: [0.1, 0.3], passos: [null, null, 0.05],
    dado: (a, T) => `Para um almoço de ${a} pessoas, usam-se ${num(T)} kg de arroz.`, perg: (b) => `Quantos quilos de arroz são necessários para ${b} pessoas?`, afirma: (b, t) => `Então, para ${b} pessoas, são necessários ${t} de arroz.` },
];

function direta(nivel) {
  return (r) => {
    const g = escolher(r, DIRETAS);
    const passo = g.passos[nivel - 1];
    if (!passo) return null;
    const u = arred(sortear(r, Math.ceil(g.u[0] / passo), Math.floor(g.u[1] / passo)) * passo);
    if (nivel > 1 && Number.isInteger(u)) return null;
    const a = sortear(r, 2, nivel === 3 ? 12 : 6);
    const b = sortear(r, a + 1, a + (nivel === 1 ? 7 : 15));
    const T = arred(u * a);
    const v = arred(u * b);
    return {
      contexto: g.dado(a, T), pergunta: g.perg(b), afirmar: (t) => g.afirma(b, t), valor: v, fmt: g.fmt, prefixo: g.prefixo, unidade: g.unidade,
      erros: [
        { valor: arred(T + (b - a)), motivo: `Somou ${b - a} porque há ${qtd(b - a, g.x)} a mais, mas cada ${g.x[0]} corresponde a ${g.fmt(u)}.` },
        { valor: arred(T * b), motivo: `Multiplicou ${num(T)} por ${b} e esqueceu de dividir por ${a}.` },
        { valor: u, motivo: `${g.fmt(u)} corresponde a 1 ${g.x[0]}. Falta multiplicar por ${b}.` },
        { valor: arred((T * a) / b), motivo: `Inverteu a proporção: com mais ${g.x[1]}, o valor aumenta, não diminui.` },
      ],
      explicacao: `Grandezas diretas: ${a}/${b} = ${num(T)}/x, então ${a} · x = ${num(T * b)} e x = ${num(v)}. Ou: 1 ${g.x[0]} corresponde a ${g.fmt(u)}, e ${b} · ${num(u)} = ${num(v)}.`,
      conta: `${num(T)} ÷ ${a} × ${b}`,
    };
  };
}

// Inversas: p de X fazem o serviço em d de Y. achar Y (nível 2) ou achar X (nível 3).
const VEL = [40, 50, 60, 70, 80, 90, 100, 120];
const INVERSAS = [
  { x: ['pedreiro', 'pedreiros'], y: ['dia', 'dias'], inv: 'quanto mais pedreiros, menos dias', fx: com('pedreiro', 'pedreiros'), fy: com('dia', 'dias'), px: (r) => sortear(r, 2, 12),
    dado: (p, d) => `${p} pedreiros constroem um muro em ${d} dias.`,
    pergY: (p) => `Em quantos dias ${p} pedreiros, no mesmo ritmo, constroem o mesmo muro?`, afirmaY: (p, t) => `Então ${p} pedreiros, no mesmo ritmo, constroem o mesmo muro em ${t}.`,
    pergX: (d) => `Quantos pedreiros, no mesmo ritmo, são necessários para construir o mesmo muro em ${d} dias?`, afirmaX: (d, t) => `Então, para construir o muro em ${d} dias, são necessários ${t}.` },
  { x: ['pintor', 'pintores'], y: ['dia', 'dias'], inv: 'quanto mais pintores, menos dias', fx: com('pintor', 'pintores'), fy: com('dia', 'dias'), px: (r) => sortear(r, 2, 10),
    dado: (p, d) => `${p} pintores pintam uma escola em ${d} dias.`,
    pergY: (p) => `Em quantos dias ${p} pintores, no mesmo ritmo, pintam a mesma escola?`, afirmaY: (p, t) => `Então ${p} pintores, no mesmo ritmo, pintam a escola em ${t}.`,
    pergX: (d) => `Quantos pintores, no mesmo ritmo, são necessários para pintar a escola em ${d} dias?`, afirmaX: (d, t) => `Então, para pintar a escola em ${d} dias, são necessários ${t}.` },
  { x: ['torneira', 'torneiras'], y: ['hora', 'horas'], inv: 'quanto mais torneiras, menos horas', fx: com('torneira', 'torneiras'), fy: com('hora', 'horas'), px: (r) => sortear(r, 2, 8),
    dado: (p, d) => `${p} torneiras iguais enchem uma piscina em ${d} horas.`,
    pergY: (p) => `Em quantas horas ${p} torneiras iguais enchem a mesma piscina?`, afirmaY: (p, t) => `Então ${p} torneiras iguais enchem a piscina em ${t}.`,
    pergX: (d) => `Quantas torneiras iguais são necessárias para encher a piscina em ${d} horas?`, afirmaX: (d, t) => `Então, para encher a piscina em ${d} horas, são necessárias ${t}.` },
  { x: ['máquina', 'máquinas'], y: ['hora', 'horas'], inv: 'quanto mais máquinas, menos horas', fx: com('máquina', 'máquinas'), fy: com('hora', 'horas'), px: (r) => sortear(r, 2, 9),
    dado: (p, d) => `${p} máquinas iguais fazem um serviço em ${d} horas.`,
    pergY: (p) => `Em quantas horas ${p} máquinas iguais fazem o mesmo serviço?`, afirmaY: (p, t) => `Então ${p} máquinas iguais fazem o serviço em ${t}.`,
    pergX: (d) => `Quantas máquinas iguais são necessárias para fazer o serviço em ${d} horas?`, afirmaX: (d, t) => `Então, para fazer o serviço em ${d} horas, são necessárias ${t}.` },
  { x: ['km/h', 'km/h'], y: ['hora', 'horas'], inv: 'quanto maior a velocidade, menor o tempo', fx: (n) => `${num(n)} km/h`, fy: com('hora', 'horas'), px: (r) => escolher(r, VEL),
    dado: (p, d) => `Um ônibus a ${p} km/h faz uma viagem em ${d} horas.`,
    pergY: (p) => `Quanto tempo ele levaria a ${p} km/h?`, afirmaY: (p, t) => `A ${p} km/h, ele levaria ${t}.`,
    pergX: (d) => `Qual deveria ser a velocidade para fazer a mesma viagem em ${d} horas?`, afirmaX: (d, t) => `Para fazer a viagem em ${d} horas, a velocidade deveria ser ${t}.` },
];

const inteiros = (m) => m && { ...m, erros: m.erros.filter((e) => Number.isInteger(e.valor)) };
function inversa(achar) {
  return (r) => inteiros(inversaBruta(achar, r));
}
function inversaBruta(achar, r) {
  {
    const g = escolher(r, INVERSAS);
    const p1 = g.px(r);
    const d1 = sortear(r, 2, 12);
    const P = p1 * d1;
    if (achar === 'Y') {
      const p2 = g.px(r);
      const v = P / p2;
      if (p2 === p1 || !Number.isInteger(v)) return null;
      const muda = p2 > p1 ? `Tirou ${p2 - p1}` : `Somou ${p1 - p2}`;
      return {
        contexto: g.dado(p1, d1), pergunta: g.pergY(p2), afirmar: (t) => g.afirmaY(p2, t), valor: v, fmt: g.fy, unidade: g.y[1],
        erros: [
          { valor: (d1 * p2) / p1, motivo: `Foi resolvida como direta, mas as grandezas são inversas: ${g.inv}.` },
          { valor: P, motivo: `${P} é o produto ${p1} · ${d1}. Falta dividir por ${p2}.` },
          { valor: d1 - (p2 - p1), motivo: `${muda} porque a diferença é ${Math.abs(p2 - p1)}, mas nas inversas não se soma nem se subtrai: multiplica e divide.` },
          { valor: d1, motivo: `Manteve ${d1}, mas mudando uma grandeza a outra também muda.` },
        ],
        explicacao: `Inversas: ${g.inv}. Invertendo uma razão: ${p2}/${p1} = ${d1}/x, então ${p2} · x = ${P} e x = ${num(v)}.`,
        conta: `${p1} × ${d1} ÷ ${p2}`,
      };
    }
    const d2 = sortear(r, 2, 15);
    const v = P / d2;
    if (d2 === d1 || !Number.isInteger(v)) return null;
    return {
      contexto: g.dado(p1, d1), pergunta: g.pergX(d2), afirmar: (t) => g.afirmaX(d2, t), valor: v, fmt: g.fx, unidade: g.x[1],
      erros: [
        { valor: (p1 * d2) / d1, motivo: `Foi resolvida como direta, mas as grandezas são inversas: ${g.inv}.` },
        { valor: P, motivo: `${P} é o produto ${p1} · ${d1}. Falta dividir por ${d2}.` },
        { valor: p1 + (d1 - d2), motivo: `Usou a diferença entre ${d1} e ${d2}, mas nas inversas não se soma nem se subtrai: multiplica e divide.` },
        { valor: p1, motivo: `Manteve ${p1}, mas mudando uma grandeza a outra também muda.` },
      ],
      explicacao: `Inversas: ${g.inv}. Invertendo uma razão: ${d2}/${d1} = ${p1}/x, então ${d2} · x = ${P} e x = ${num(v)}.`,
      conta: `${p1} × ${d1} ÷ ${d2}`,
    };
  }
}

export const MODELOS = [
  { nivel: 1, tipos: TRES, criar: direta(1) },
  { nivel: 2, tipos: TRES, criar: direta(2) },
  { nivel: 2, tipos: TRES, criar: inversa('Y') },
  { nivel: 3, tipos: TRES, criar: direta(3) },
  { nivel: 3, tipos: TRES, criar: inversa('X') },
];

// Associar: 4 proporções com valores de x diferentes.
function proporcao(r, nivel) {
  const a = sortear(r, 1, 6), b = sortear(r, 2, 12), k = sortear(r, 2, 6);
  if (nivel === 1) return { esq: `${a}/${b} = ${a * k}/x`, x: b * k, conta: `${b} × ${a * k} ÷ ${a}`, cruz: `${a} · x = ${b * a * k}` };
  if (nivel === 2) {
    const forma = sortear(r, 0, 2);
    if (forma === 0) return { esq: `${a}/${b} = x/${b * k}`, x: a * k, conta: `${a} × ${b * k} ÷ ${b}`, cruz: `${b} · x = ${a * b * k}` };
    if (forma === 1) return { esq: `${a}/x = ${a * k}/${b}`, x: b / k, conta: `${a} × ${b} ÷ ${a * k}`, cruz: `${a * k} · x = ${a * b}` };
    return { esq: `x/${b} = ${a * k}/${a}`, x: b * k, conta: `${b} × ${a * k} ÷ ${a}`, cruz: `${a} · x = ${b * a * k}` };
  }
  const g = escolher(r, INVERSAS.slice(0, 4));
  const p1 = g.px(r), d1 = sortear(r, 2, 12), p2 = g.px(r);
  if (p1 === p2) return null;
  return { esq: `${g.fx(p1)} em ${g.fy(d1)}; ${g.fx(p2)} em x ${g.y[1]}`, x: (p1 * d1) / p2, conta: `${p1} × ${d1} ÷ ${p2}`, cruz: `${p2} · x = ${p1 * d1}` };
}

export function associar(r, nivel) {
  const itens = [];
  while (itens.length < 4) {
    const it = proporcao(r, nivel);
    if (it && Number.isInteger(it.x) && it.x > 0 && !itens.some((o) => o.x === it.x || o.esq === it.esq)) itens.push(it);
  }
  return {
    nivel, tipo: 'associar',
    enunciado: nivel === 3 ? 'Cada linha é um serviço feito no mesmo ritmo (grandezas inversas). Ligue cada uma ao valor de x.' : 'Ligue cada proporção ao valor de x.',
    pares: itens.map((it) => [it.esq, `x = ${num(it.x)}`]),
    conta: itens.map((it) => it.conta),
    explicacao: `${nivel === 3 ? 'Inversas: multiplique os dois valores conhecidos e divida pelo novo.' : 'Multiplique cruzado.'} ${itens.map((it) => `${it.cruz}, x = ${num(it.x)}`).join('; ')}.`,
  };
}
