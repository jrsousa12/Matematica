// Contas do dia, degraus 6 e 7: somar, subtrair, multiplicar e dividir decimais. Os números chegam como texto ("3,5").
import { ate, comCasas, decimal, erro, lerDecimal } from './contas-numeros.js';
import { comFinal, errosDeSomar, errosDeSubtrair, linhaDoVai, somar, subtrair } from './contas-colunas.js';

const CASAS = [[1, 1], [1, 2], [2, 1], [2, 2], [0, 1], [0, 2]];
// Número com exatamente c casas (o último algarismo não é zero)
const sortearDecimal = (s, c, max) => (c ? comCasas(ate(() => s.int(11, max * 10 ** c), (v) => v % 10 !== 0), c) : String(s.int(2, max)));
const par = (s) => { const [x, y] = s.pick(CASAS); return [sortearDecimal(s, x, 20), sortearDecimal(s, y, 9)]; };

// Os dois com a mesma quantidade de casas, a conta em pé alinhada pela vírgula e o texto do primeiro passo
function alinhar(a, b, sinal) {
  const A = lerDecimal(a), B = lerDecimal(b), casas = Math.max(A.c, B.c);
  const x = A.v * 10 ** (casas - A.c), y = B.v * 10 ** (casas - B.c);
  const vao = (t, c) => t + ' '.repeat(casas - c + (c === 0 && casas ? 1 : 0));
  return { A, B, casas, x, y, igual: A.c === B.c, escrever: (v) => decimal(v, casas), linhas: [comCasas(x, casas), comCasas(y, casas)],
    armada: { sinal, linhas: [vao(a, A.c), vao(b, B.c)] },
    antes: A.c === B.c ? 'Vírgula embaixo de vírgula.' : `Vírgula embaixo de vírgula. Complete com zero: ${comCasas(x, casas)} ${sinal} ${comCasas(y, casas)}.` };
}
const semVirgula = (v) => erro('sem_virgula', v, 'Faltou a vírgula');

export const dsoma = {
  sortear: par,
  montar(a, b) {
    const t = alinhar(a, b, '+'), r = somar(t.x, t.y), certa = t.escrever(r.certa), pot = 10 ** t.casas;
    const depois = (t.A.v % 10 ** t.A.c) + (t.B.v % 10 ** t.B.c), inteiros = Math.floor(t.x / pot) + Math.floor(t.y / pot);
    const soltas = t.igual ? erro('partes_separadas', `${inteiros},${String(depois).padStart(t.casas, '0')}`, 'Depois da vírgula passou de 1 inteiro')
      : erro('desalinhou', `${inteiros},${String(depois).padStart(t.casas, '0')}`, 'Vírgula embaixo de vírgula');
    return { texto: `${a} + ${b}`, certa, passos: [t.antes, ...comFinal(r.passos, certa)], armada: t.armada,
      erros: [semVirgula(r.certa), soltas, ...(t.igual ? [] : [erro('desalinhou', t.escrever(t.A.v + t.B.v), 'Vírgula embaixo de vírgula')]), errosDeSomar(r, t.escrever)[0],
        ...(t.x > t.y ? [erro('trocou_operacao', t.escrever(t.x - t.y), 'Aqui é para somar')] : [])],
      resolvida: { sinal: '+', linhas: t.linhas, vai: linhaDoVai(t.linhas[0], r.vais), res: [comCasas(r.certa, t.casas)] } };
  },
};

export const dmenos = {
  sortear: (s) => ate(() => par(s), ([a, b]) => { const t = alinhar(a, b, '−'); return t.x - t.y > 4 && subtrair(t.x, t.y).trocou !== t.x - t.y; }),
  montar(a, b) {
    const t = alinhar(a, b, '−'), r = subtrair(t.x, t.y, true), certa = t.escrever(r.certa), [trocou, naoDescontou] = errosDeSubtrair(r, t.escrever);
    // Faltava casa em cima: quem só desce o algarismo de baixo erra igual a quem troca; o motivo é o zero que faltou
    const daColuna = t.A.c < t.B.c ? { ...trocou, codigo: 'sem_completar_zero', titulo: 'Faltou completar com zero' } : trocou;
    return { texto: `${a} − ${b}`, certa, passos: [t.antes, ...comFinal(r.passos, certa)], armada: t.armada,
      erros: [semVirgula(r.certa), daColuna, naoDescontou, erro('trocou_operacao', t.escrever(t.x + t.y), 'Aqui é para subtrair')],
      resolvida: { sinal: '−', linhas: t.linhas, vai: '', res: [comCasas(r.certa, t.casas)] } };
  },
};

const DE_DEZ = { 10: 1, 100: 2 };
const nCasas = (n) => `${n} ${n === 1 ? 'casa' : 'casas'}`;
const umaPorZero = (n) => (n === 1 ? '1 casa para cada zero' : `São ${nCasas(n)}, uma para cada zero`);

export const dvezes = {
  sortear: (s) => s.pick([
    () => [sortearDecimal(s, s.int(1, 2), 9), s.pick(['10', '100'])],
    () => [sortearDecimal(s, 1, 9), String(s.int(3, 9))],
    () => [`0,${s.int(2, 9)}`, `0,${s.int(2, 9)}`],
    () => [sortearDecimal(s, 1, 3), `0,${s.int(2, 9)}`],
  ])(),
  montar(a, b) {
    const A = lerDecimal(a), B = lerDecimal(b), casas = A.c + B.c, bruto = A.v * B.v, certa = decimal(bruto, casas), anda = DE_DEZ[b];
    const base = { texto: `${a} × ${b}`, certa };
    if (anda) return { ...base, passos: [`Vezes ${b}: a vírgula anda ${nCasas(anda)} para a direita.`, `${a} × ${b} = ${certa}.`],
      erros: [erro('zero_no_fim', a, 'Zero depois da vírgula, no fim, não muda o número'), erro('virgula_contrario', decimal(A.v, A.c + anda), 'A vírgula andou para o lado errado'),
        erro('virgula_casas', decimal(A.v * 10 ** (anda === 1 ? 2 : 1), A.c), umaPorZero(anda))] };
    return { ...base, passos: [`Sem a vírgula: ${A.v} × ${B.v} = ${bruto}.`, `Casas depois da vírgula, juntando os dois: ${casas}. Dá ${certa}.`],
      erros: [semVirgula(bruto), ...(B.c ? [erro('virgula_casas', decimal(bruto, 1), 'Junte as casas dos dois números')] : []),
        erro('trocou_operacao', decimal(A.v * 10 ** (casas - A.c) + B.v * 10 ** (casas - B.c), casas), 'Aqui é vezes, não mais')] };
  },
};

// n ÷ d quando a divisão termina (o sorteio garante)
function quociente(n, d) {
  let casas = 0;
  while ((n * 10 ** casas) % d) casas += 1;
  return decimal((n * 10 ** casas) / d, casas);
}

export const ddividir = {
  sortear: (s) => {
    const forma = s.int(1, 3), b = s.int(2, 9), q = s.int(2, 12);
    if (forma === 1) return [sortearDecimal(s, 1, 90), s.pick(['10', '100'])];
    return forma === 2 ? ate(() => [decimal(s.int(2, 12) * b, 1), String(b)], ([a]) => a.includes(',')) : [decimal(q * b, 1), `0,${b}`];
  },
  montar(a, b) {
    const A = lerDecimal(a), B = lerDecimal(b), certa = quociente(A.v * 10 ** B.c, B.v * 10 ** A.c), anda = DE_DEZ[b];
    const base = { texto: `${a} ÷ ${b}`, certa };
    if (anda) return { ...base, passos: [`Dividir por ${b}: a vírgula anda ${nCasas(anda)} para a esquerda.`, `${a} ÷ ${b} = ${certa}.`],
      erros: [erro('virgula_contrario', decimal(A.v * 10 ** anda, A.c), 'A vírgula andou para o lado errado'), erro('virgula_casas', decimal(A.v, A.c + (anda === 1 ? 2 : 1)), umaPorZero(anda))] };
    const multiplicou = erro('trocou_operacao', decimal(A.v * B.v, A.c + B.c), 'Aqui é para dividir');
    if (B.c) {
      const n = A.v * 10 ** (1 - A.c);
      return { ...base, passos: [`Tire a vírgula dos dois: vezes 10 em cada um. Fica ${n} ÷ ${B.v}.`, `${n} ÷ ${B.v} = ${certa}.`],
        erros: [erro('virgula_casas', quociente(n, B.v * 10), 'As duas vírgulas somem juntas'), multiplicou] };
    }
    return { ...base, passos: [`Sem a vírgula: ${A.v} ÷ ${B.v} = ${A.v / B.v}.`, `Devolva ${nCasas(A.c)} depois da vírgula. Dá ${certa}.`], erros: [semVirgula(A.v / B.v), multiplicou] };
  },
};
