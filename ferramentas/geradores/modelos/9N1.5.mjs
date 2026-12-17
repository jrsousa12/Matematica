// Modelos da habilidade 9N1.5 (calcular as quatro operações com números reais). Erros típicos de cada modelo ficam junto da regra.
import { frac, fracao, mmc, dec, MENOS } from '../util.mjs';

const n = (v) => (v < 0 ? `${MENOS}${-v}` : String(v));

export default [
  {
    nome: 'soma-fracoes-denominadores-diferentes', habilidade: '9N1.5', tipo: 'multipla_escolha', dificuldade: 'media',
    descricao: 'Soma ou subtração de duas frações com denominadores diferentes; a resposta certa vem simplificada.',
    gerar(r) {
      const soma = r.prox() < 0.6, b = r.pick([2, 3, 4, 5, 6, 8, 10, 12]), d = r.pick([2, 3, 4, 5, 6, 8, 10, 12]);
      if (b === d) return null;
      const a = r.int(1, b - 1), c = r.int(1, d - 1), m = mmc(b, d), s = soma ? 1 : -1;
      const num = a * (m / b) + s * c * (m / d);
      if (num <= 0 || a * d === c * b) return null;
      const certa = fracao(num, m), op = soma ? '+' : MENOS, verbo = soma ? 'Somou' : 'Subtraiu';
      return {
        enunciado: `Quanto é ${frac(a, b)} ${op} ${frac(c, d)}?`, certa: certa.html, conta: `${a}/${b} ${soma ? '+' : '-'} ${c}/${d}`,
        erros: r.embaralhar([
          { texto: fracao(a + s * c, b + s * d).html, motivo: `${verbo} os numeradores e também os denominadores. Os denominadores são diferentes: antes é preciso igualá-los.` },
          { texto: fracao(a + s * c, b).html, motivo: `Operou só os numeradores e manteve o denominador ${b}. Os denominadores são diferentes: antes é preciso igualá-los.` },
          { texto: fracao(a + s * c, b * d).html, motivo: `Multiplicou os denominadores, mas não ajustou os numeradores para o novo denominador.` },
          { texto: fracao(a * c, b * d).html, motivo: `Multiplicou as frações em vez de ${soma ? 'somar' : 'subtrair'}.` },
        ]),
        acerto: `Com denominador ${m}: ${frac(a * (m / b), m)} ${op} ${frac(c * (m / d), m)} = ${frac(num, m)}${certa.d === m ? '' : ` = ${certa.html}`}.`,
        erro: `A resposta certa é ${certa.html}. Primeiro escreva as duas frações com o mesmo denominador (${m}); depois ${soma ? 'some' : 'subtraia'} só os numeradores e simplifique.`,
      };
    },
  },
  {
    nome: 'multiplicacao-decimais', habilidade: '9N1.5', tipo: 'numerica', dificuldade: 'media', forma: 'decimal',
    descricao: 'Produto de dois decimais com uma casa cada (ex.: 4,2 × 0,6); a vírgula do resultado é o ponto do erro.',
    gerar(r) {
      const x = r.int(12, 98), y = r.int(2, 9), p = x * y;
      if (x % 10 === 0 || p % 10 === 0) return null;
      return {
        enunciado: `Calcule ${dec(x, 1)} × ${dec(y, 1)}. Escreva a resposta com vírgula.`, certa: dec(p, 2), conta: `${dec(x, 1)} × ${dec(y, 1)}`,
        erros: [
          { texto: String(p), motivo: `Multiplicou ${x} × ${y} e esqueceu a vírgula. Cada fator tem uma casa decimal, então o resultado tem duas.` },
          { texto: dec(p, 1), motivo: `A vírgula ficou com uma casa só. Somando as casas dos dois fatores (1 + 1), o resultado tem duas casas.` },
          { texto: dec(p, 3), motivo: `A vírgula ficou com três casas. Os fatores têm uma casa cada, então o resultado tem duas.` },
        ],
        acerto: `${x} × ${y} = ${p}. Os dois fatores têm uma casa decimal cada, então o resultado tem duas casas: ${dec(p, 2)}.`,
        erro: `Multiplique como se fossem inteiros: ${x} × ${y} = ${p}. Depois conte as casas decimais dos fatores (1 + 1 = 2) e coloque a vírgula: ${dec(p, 2)}.`,
      };
    },
  },
  {
    nome: 'multiplicacao-regra-dos-sinais', habilidade: '9N1.5', tipo: 'multipla_escolha', dificuldade: 'facil',
    descricao: 'Produto de dois números inteiros com sinais; os erros são o sinal trocado, somar e subtrair.',
    gerar(r) {
      const a = r.int(2, 9) * r.pick([1, -1]), b = r.int(2, 9) * r.pick([1, -1]), p = a * b;
      if (Math.abs(a) === Math.abs(b)) return null;
      const par = (v) => (v < 0 ? `(${n(v)})` : String(v)), cp = (v) => (v < 0 ? `(${v})` : String(v));
      return {
        enunciado: `Quanto é ${par(a)} × ${par(b)}?`, certa: n(p), conta: `${cp(a)} × ${cp(b)}`,
        erros: r.embaralhar([
          { texto: n(-p), motivo: `O sinal ficou trocado. ${a < 0 === b < 0 ? 'Sinais iguais dão resultado positivo.' : 'Sinais diferentes dão resultado negativo.'}` },
          { texto: n(a + b), motivo: `Somou os números em vez de multiplicar.` },
          { texto: n(a - b), motivo: `Subtraiu os números em vez de multiplicar.` },
          { texto: n(Math.abs(p)), motivo: `Ignorou os sinais. ${p < 0 ? 'Sinais diferentes dão resultado negativo.' : 'O resultado é positivo, mas confira o cálculo.'}` },
        ]),
        acerto: `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(p)}. ${a < 0 === b < 0 ? 'Sinais iguais: o resultado é positivo.' : 'Sinais diferentes: o resultado é negativo.'} Resposta: ${n(p)}.`,
        erro: `Multiplique os números sem os sinais (${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(p)}). Sinais iguais dão resultado positivo; sinais diferentes, negativo. Resposta: ${n(p)}.`,
      };
    },
  },
];
