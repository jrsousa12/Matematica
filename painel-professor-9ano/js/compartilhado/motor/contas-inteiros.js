// Contas do dia, degraus 1 a 5: somar e subtrair, tabuada, multiplicar, dividir e ordem das operações.
// Cada modelo: sortear(s) devolve os números; montar(...números) devolve { texto, certa, erros, passos, armada?, resolvida? }.
import { algarismos, ate, erro, juntar } from './contas-numeros.js';
import { comFinal, errosDeSomar, errosDeSubtrair, linhaDoVai, somar, subtrair } from './contas-colunas.js';

const TROCOU_CONTA = 'trocou_operacao';

export const soma = {
  sortear: (s) => ate(() => { const [x, y] = s.pick([[2, 2], [3, 2], [3, 3]]); return [s.algs(x), s.algs(y)]; }, ([a, b]) => somar(a, b).passos.some((p) => p.includes('vai 1'))),
  montar(a, b) {
    const r = somar(a, b), linhas = [String(a), String(b)];
    return { texto: `${a} + ${b}`, certa: r.certa, passos: comFinal(r.passos, r.certa),
      erros: [...errosDeSomar(r), erro(TROCOU_CONTA, Math.abs(a - b), 'Aqui é para somar')],
      armada: { sinal: '+', linhas }, resolvida: { sinal: '+', linhas, vai: linhaDoVai(linhas[0], r.vais), res: [String(r.certa)] } };
  },
};

export const menos = {
  sortear: (s) => ate(() => { const [x, y] = s.pick([[2, 2], [3, 2], [3, 3]]); return [s.algs(x), s.algs(y)]; },
    ([a, b]) => a - b > 4 && subtrair(a, b).trocou !== a - b),
  montar(a, b) {
    const r = subtrair(a, b), linhas = [String(a), String(b)];
    return { texto: `${a} − ${b}`, certa: r.certa, passos: comFinal(r.passos, r.certa),
      erros: [...errosDeSubtrair(r), erro(TROCOU_CONTA, a + b, 'Aqui é para subtrair')],
      armada: { sinal: '−', linhas }, resolvida: { sinal: '−', linhas, vai: '', res: [String(r.certa)] } };
  },
};

// Um caminho de cabeça para cada tabuada, do fator mais fácil para o mais difícil. x é o outro fator.
const ATALHOS = {
  10: (x) => [`Vezes 10: escreva o ${x} e um zero.`],
  2: (x) => [`Vezes 2 é o dobro: ${x} + ${x} = ${2 * x}.`],
  5: (x) => [`Vezes 10 é fácil: ${x} × 10 = ${10 * x}.`, `Vezes 5 é a metade: ${5 * x}.`],
  9: (x) => [`Vezes 10 é fácil: ${x} × 10 = ${10 * x}.`, `Tire um ${x}: ${10 * x} − ${x} = ${9 * x}.`],
  3: (x) => [`Comece pelo dobro: ${x} × 2 = ${2 * x}.`, `Some mais um ${x}: ${2 * x} + ${x} = ${3 * x}.`],
  4: (x) => [`O dobro: ${x} × 2 = ${2 * x}.`, `O dobro de novo: ${2 * x} × 2 = ${4 * x}.`],
  6: (x) => [`Comece por uma que você sabe: ${x} × 5 = ${5 * x}.`, `Some mais um ${x}: ${5 * x} + ${x} = ${6 * x}.`],
};
function passosDaTabuada(a, b) {
  const facil = [10, 2, 5, 9, 3, 4, 6].find((n) => n === a || n === b);
  if (facil) return ATALHOS[facil](facil === b ? a : b);
  if (a === 8 && b === 8) return ['Metade do caminho: 8 × 4 = 32.', 'O dobro: 32 × 2 = 64.'];
  if (a === b) return ['Separe o 7 em 5 e 2: 7 × 5 = 35 e 7 × 2 = 14.', 'Junte: 35 + 14 = 49.'];
  return ['Comece por uma que você sabe: 7 × 7 = 49.', 'Some mais um 7: 49 + 7 = 56.'];
}
const vizinhas = (a, b) => [[a, b - 1], [a, b + 1], [a - 1, b], [a + 1, b]].map(([x, y]) => erro('tabuada_vizinha', x * y, `Quase! ${x * y} é ${x} × ${y}`));

export const tabuada = {
  sortear: (s) => [s.int(2, 10), s.int(3, 9)],
  montar(a, b) {
    const certa = a * b, perto = vizinhas(a, b), ja = new Set([a + b, ...perto.map((e) => Number(e.resposta))]);
    return { texto: `${a} × ${b}`, certa, passos: passosDaTabuada(a, b),
      erros: [erro(TROCOU_CONTA, a + b, 'Aqui é vezes, não mais'), ...perto,
        ...[-2, -1, 1, 2].map((d) => certa + d).filter((v) => !ja.has(v)).map((v) => erro('tabuada_perto', v, 'Quase! Chegou bem perto'))] };
  },
};

function vezesUm(a, b) {
  const A = algarismos(a), vais = [], passos = [];
  let vai = 0;
  A.forEach((x, i) => {
    const p = x * b, total = p + vai, conta = `${x} × ${b} = ${p}${vai ? `, mais ${vai} dá ${total}` : ''}.`;
    vais.push(vai);
    vai = i < A.length - 1 ? Math.floor(total / 10) : 0;
    passos.push(vai ? `${conta} Escreve ${total % 10} e vai ${vai}.` : conta);
  });
  const secas = A.map((x) => x * b);
  return { vais, passos, semVai: juntar(secas.map((p, i) => (i < A.length - 1 ? p % 10 : p))), vaiEscrito: juntar(secas) };
}

export const vezes = {
  sortear: (s) => ate(() => { const [x, y] = s.pick([[2, 1], [3, 1], [2, 2], [2, 2]]); return [s.algs(x), y === 1 ? s.int(3, 9) : s.algs(2)]; },
    ([a, b]) => a % 10 !== 0 && b % 10 !== 0 && (b > 9 || vezesUm(a, b).semVai !== a * b)),
  montar(a, b) {
    const certa = a * b, linhas = [String(a), String(b)], base = { texto: `${a} × ${b}`, certa, armada: { sinal: '×', linhas } };
    const trocou = erro(TROCOU_CONTA, a + b, 'Aqui é vezes, não mais');
    if (b < 10) {
      const r = vezesUm(a, b);
      return { ...base, passos: comFinal(r.passos, certa), erros: [erro('sem_vai_um', r.semVai, 'Faltou somar o que foi'), erro('vai_um_escrito', r.vaiEscrito, 'O “vai” ficou escrito na resposta'), trocou],
        resolvida: { sinal: '×', linhas, vai: linhaDoVai(linhas[0], r.vais), res: [String(certa)] } };
    }
    const u = b % 10, d = (b - u) / 10, au = a % 10, ad = (a - au) / 10;
    return { ...base, passos: [`${a} × ${u} = ${a * u}.`, `${a} × ${d * 10} = ${a * d * 10}.`, `${a * u} + ${a * d * 10} = ${certa}.`],
      erros: [erro('sem_deslocar', a * u + a * d, `O ${d} do ${b} vale ${d * 10}`), erro('so_unidades', a * u, `Faltou multiplicar pela dezena (o ${d} do ${b})`),
        erro('sem_cruzar', ad * d * 100 + au * u, 'Faltou cruzar as dezenas com as unidades'), trocou],
      resolvida: { sinal: '×', linhas, vai: '', res: [String(a * u), String(a * d * 10), String(certa)] } };
  },
};

function passosDeDividir(a, b) {
  const passos = [];
  let resto = 0, comecou = false;
  [...String(a)].map(Number).forEach((x) => {
    const n = resto * 10 + x, q = Math.floor(n / b), desce = comecou ? `Desce o ${x}: ` : '';
    resto = n % b;
    if (q) passos.push(resto ? `${desce}${n} ÷ ${b} dá ${q} e sobra ${resto}.` : `${desce}${n} ÷ ${b} = ${q}.`);
    else if (!comecou) passos.push(`${n} não dá para dividir por ${b}: junte o próximo algarismo.`);
    else passos.push(n ? `${desce}${n} não dá para dividir por ${b}. Escreve 0.` : `${desce}0 ÷ ${b} = 0. Escreve 0.`);
    comecou = comecou || q > 0;
  });
  return passos;
}

export const dividir = {
  // Uma em cada três tem zero no meio ou no fim do resultado, onde mora o erro mais comum
  sortear: (s) => { const b = s.int(3, 9), q = s.int(1, 3) === 1 ? s.pick([s.int(1, 9) * 100 + s.int(1, 9), s.int(2, 9) * 10]) : s.int(12, 99); return [q * b, b]; },
  montar(a, b) {
    const certa = a / b;
    return { texto: `${a} ÷ ${b}`, certa, passos: comFinal(passosDeDividir(a, b), certa),
      erros: [erro('sem_zero', Number(String(certa).replaceAll('0', '')), 'Faltou um zero no resultado'),
        erro('resto_esquecido', juntar(algarismos(a).map((x) => Math.floor(x / b))), 'O que sobrou precisa descer junto'),
        ...[-1, 1].map((d) => erro('divisao_perto', certa + d, `Quase! Confira: ${certa + d} × ${b} = ${(certa + d) * b}`))] };
  },
};

const MULT = 'Primeiro a multiplicação', DIV = 'Primeiro a divisão', ORDEM = 'ordem_trocada';
const FORMAS = {
  mais_vezes: { sortear: (s) => [s.int(2, 12), s.int(2, 9), s.int(2, 9)],
    ver: (a, b, c) => [`${a} + ${b} × ${c}`, a + b * c, (a + b) * c, MULT, [`${MULT}: ${b} × ${c} = ${b * c}.`, `Depois a soma: ${a} + ${b * c} = ${a + b * c}.`]] },
  menos_vezes: { sortear: (s) => { const b = s.int(2, 9), c = s.int(2, 6); return [b * c + s.int(1, 20), b, c]; },
    ver: (a, b, c) => [`${a} − ${b} × ${c}`, a - b * c, (a - b) * c, MULT, [`${MULT}: ${b} × ${c} = ${b * c}.`, `Depois a subtração: ${a} − ${b * c} = ${a - b * c}.`]] },
  parenteses: { sortear: (s) => [s.int(2, 9), s.int(2, 9), s.int(2, 9)],
    ver: (a, b, c) => [`(${a} + ${b}) × ${c}`, (a + b) * c, a + b * c, 'Primeiro os parênteses', [`Primeiro os parênteses: ${a} + ${b} = ${a + b}.`, `Depois a multiplicação: ${a + b} × ${c} = ${(a + b) * c}.`]] },
  mais_dividir: { sortear: (s) => { const c = s.int(2, 6); return [c * s.int(1, 5), c * s.int(2, 9), c]; },
    ver: (a, b, c) => [`${a} + ${b} ÷ ${c}`, a + b / c, (a + b) / c, DIV, [`${DIV}: ${b} ÷ ${c} = ${b / c}.`, `Depois a soma: ${a} + ${b / c} = ${a + b / c}.`]] },
  menos_mais: { sortear: (s) => { const b = s.int(2, 9), c = s.int(2, 9); return [b + c + s.int(1, 12), b, c]; },
    ver: (a, b, c) => [`${a} − ${b} + ${c}`, a - b + c, a - (b + c), 'Soma e subtração: da esquerda para a direita', [`Da esquerda para a direita: ${a} − ${b} = ${a - b}.`, `Depois: ${a - b} + ${c} = ${a - b + c}.`]] },
  dividir_vezes: { sortear: (s) => { const b = s.int(2, 4), c = s.int(2, 4); return [b * c * s.int(2, 5), b, c]; },
    ver: (a, b, c) => [`${a} ÷ ${b} × ${c}`, (a / b) * c, a / (b * c), 'Multiplicação e divisão: da esquerda para a direita', [`Da esquerda para a direita: ${a} ÷ ${b} = ${a / b}.`, `Depois: ${a / b} × ${c} = ${(a / b) * c}.`]] },
};
export const ordem = {
  sortear: (s) => { const f = s.pick(Object.keys(FORMAS)); return [f, ...FORMAS[f].sortear(s)]; },
  montar(forma, a, b, c) {
    const [texto, certa, errada, titulo, passos] = FORMAS[forma].ver(a, b, c);
    return { texto, certa, passos, erros: [erro(ORDEM, errada, titulo)] };
  },
};
