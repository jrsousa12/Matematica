// Contas do dia, degraus 9 e 10: números com sinal.
import { ate, entreParenteses, erro, inteiro } from './contas-numeros.js';

// A história do dinheiro: quem tem, quem deve e quanto fica
function historia(x, y) {
  const r = x + y, fim = `${inteiro(x)} ${y < 0 ? '−' : '+'} ${Math.abs(y)} = ${inteiro(r)}.`;
  const sobra = r > 0 ? `Sobra ${r}` : r < 0 ? `Fica devendo ${-r}` : 'Fica sem nada';
  if (x < 0 && y < 0) return [`Você deve ${-x} e gasta mais ${-y}.`, `Agora deve ${-r}: ${fim}`];
  if (x < 0) return [`Você deve ${-x} e paga ${y}.`, `${r < 0 ? `Ainda deve ${-r}` : sobra}: ${fim}`];
  if (y < 0) return [`Você tem ${x} e gasta ${-y}.`, `${sobra}: ${fim}`];
  return [`Os dois são positivos: ${fim}`];
}

export const sinais = {
  sortear: (s) => ate(() => {
    const a = s.int(2, 15), b = s.int(2, 15);
    return s.pick([[-a, '+', b], [a, '-', b], [-a, '-', b], [a, '+', -b], [-a, '+', -b], [a, '-', -b], [-a, '-', -b]]);
  }, ([a, op, b]) => { const y = op === '+' ? b : -b; return Math.abs(a) !== Math.abs(b) && (a < 0 || b < 0 || a + y < 0); }),
  montar(a, op, b) {
    const y = op === '+' ? b : -b, certa = a + y, sinal = op === '+' ? '+' : '−', texto = `${inteiro(a)} ${sinal} ${entreParenteses(b)}`, erros = [];
    if (b < 0) erros.push(erro('sinal_do_parenteses', a - y, op === '+' ? 'Mais com menos vira menos' : 'Menos com menos vira mais'));
    if (a < 0 && y < 0) erros.push(erro('regra_do_vezes', -certa, 'Duas dívidas juntas: o resultado continua negativo'), ...[1, -1].map((k) => erro('juntou_errado', k * (Math.abs(a) - Math.abs(y)), 'Sinais iguais: junte os dois')));
    else if (a < 0 || y < 0) {
      const total = Math.abs(a) + Math.abs(y);
      erros.push(erro('sinal_trocado', -certa, 'Vale o sinal do número mais longe do zero'), erro('juntou_errado', a < 0 ? -total : total, 'Os sinais são diferentes'), erro('juntou_errado', a < 0 ? total : -total, 'Os sinais são diferentes'));
    } else erros.push(erro('sinal_trocado', -certa, `Os dois ficam positivos: ${a} + ${y} = ${certa}`));
    const antes = b < 0 ? [`${op === '+' ? 'Mais com menos vira menos' : 'Menos com menos vira mais'}: ${inteiro(a)} ${y < 0 ? '−' : '+'} ${Math.abs(y)}.`] : [];
    return { texto, certa, erros, passos: [...antes, ...historia(a, y)] };
  },
};

const REGRA = (a, b) => (a * b > 0 ? 'Sinais iguais: o resultado é positivo' : 'Sinais diferentes: o resultado é negativo');
const comSinais = (s, a, b) => s.pick([[-a, b], [a, -b], [-a, -b], [-a, -b]]);
function montarProduto(a, b, sinal, certa) {
  const m = Math.abs;
  return { texto: `${inteiro(a)} ${sinal} ${entreParenteses(b)}`, certa,
    passos: [`Sem os sinais: ${m(a)} ${sinal} ${m(b)} = ${m(certa)}.`, `${REGRA(a, b)}. Dá ${inteiro(certa)}.`],
    erros: [erro('sinal_do_vezes', -certa, REGRA(a, b)), ...[a + b, -(a + b)].filter(() => sinal === '×').map((v) => erro('trocou_operacao', v, 'Aqui é vezes, não mais'))] };
}
export const svezes = { sortear: (s) => comSinais(s, s.int(2, 10), s.int(3, 9)), montar: (a, b) => montarProduto(a, b, '×', a * b) };
export const sdividir = { sortear: (s) => { const b = s.int(2, 9); return comSinais(s, b * s.int(2, 10), b); }, montar: (a, b) => montarProduto(a, b, '÷', a / b) };
