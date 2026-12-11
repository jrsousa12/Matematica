// Modelos da habilidade 9N1.11 (primos, múltiplos, divisores e decomposição em fatores primos).
import { sup } from '../util.mjs';

export const ehPrimo = (x) => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return x > 1; };
const menorDivisor = (x) => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return i; return x; };
const PRIMOS = [2, 3, 5, 7];
// Fatores como texto: { 2: 3, 5: 1 } -> "2³ × 5" (expoente 1 não aparece).
const texto = (f) => Object.entries(f).filter(([, e]) => e > 0).map(([p, e]) => (e === 1 ? p : sup(p, e))).join(' × ');
export const valor = (f) => Object.entries(f).reduce((v, [p, e]) => v * Number(p) ** e, 1);

export default [
  {
    nome: 'divisor-de-um-numero', habilidade: '9N1.11', tipo: 'multipla_escolha', dificuldade: 'facil',
    descricao: 'Qual número é divisor de N? Os outros três deixam resto na divisão (o motivo mostra a conta).',
    gerar(r) {
      const N = r.pick([24, 30, 36, 40, 42, 48, 54, 56, 60, 63, 72, 80, 84, 90, 96, 100, 108, 120]);
      const divs = Array.from({ length: 11 }, (_, i) => i + 4).filter((x) => N % x === 0), nao = Array.from({ length: 11 }, (_, i) => i + 4).filter((x) => N % x !== 0);
      if (!divs.length || nao.length < 3) return null;
      const certa = r.pick(divs);
      return {
        enunciado: `Qual dos números abaixo é divisor de ${N}?`, certa: String(certa),
        erros: r.embaralhar(nao).map((x) => ({ texto: String(x), motivo: `${N} ÷ ${x} dá ${Math.floor(N / x)} e sobra ${N % x}. Divisor é o número que divide ${N} sem deixar resto.` })),
        acerto: `${N} ÷ ${certa} = ${N / certa}, sem resto. Por isso ${certa} é divisor de ${N}.`,
        erro: `Divisor de ${N} é o número que divide ${N} sem deixar resto. Aqui, ${N} ÷ ${certa} = ${N / certa}.`,
      };
    },
  },
  {
    nome: 'decomposicao-em-fatores-primos', habilidade: '9N1.11', tipo: 'multipla_escolha', dificuldade: 'media',
    descricao: 'Qual é a decomposição de N em fatores primos? Erros: expoente a mais, fator esquecido e fator composto.',
    gerar(r) {
      const ps = r.embaralhar(PRIMOS).slice(0, r.int(2, 3)).sort((a, b) => a - b), f = Object.fromEntries(ps.map((p) => [p, r.int(1, 3)]));
      const N = valor(f);
      if (N > 400) return null;
      const [p0, p1] = ps, mais = { ...f, [p0]: f[p0] + 1 }, falta = { ...f, [p1]: f[p1] - 1 };
      return {
        enunciado: `Qual é a decomposição de ${N} em fatores primos?`, certa: texto(f),
        erros: r.embaralhar([
          { texto: texto(mais), motivo: `${texto(mais)} = ${valor(mais)}, e não ${N}. O expoente de ${p0} está um a mais.` },
          { texto: texto(falta), motivo: `${texto(falta)} = ${valor(falta)}, e não ${N}. Faltou um fator ${p1}.` },
          { texto: `${p0 * p1} × ${texto({ ...f, [p0]: f[p0] - 1, [p1]: f[p1] - 1 })}`.replace(/ × $/, ''), motivo: `${p0 * p1} não é primo (${p0 * p1} = ${p0} × ${p1}). Na decomposição só entram fatores primos.` },
        ]),
        acerto: `${texto(f)} = ${N}, e todos os fatores são primos.`,
        erro: `Divida ${N} pelos primos (${ps.join(', ')}) até chegar a 1. O resultado é ${texto(f)}.`,
      };
    },
  },
  {
    nome: 'numero-primo-verdadeiro-ou-falso', habilidade: '9N1.11', tipo: 'verdadeiro_falso', dificuldade: 'facil',
    descricao: 'Afirma que N é primo; nas falsas, N é um ímpar composto que parece primo.',
    gerar(r, alvo) {
      const N = alvo ? r.pick([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]) : r.pick([21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 87, 91, 93, 99]);
      if (ehPrimo(N) !== alvo) return null;
      const d = menorDivisor(N);
      return {
        enunciado: `O número ${N} é primo.`, correta: alvo,
        acerto: alvo ? `${N} só tem dois divisores: 1 e ${N}.` : `${N} = ${d} × ${N / d}, então tem outros divisores além de 1 e ${N}.`,
        erro: alvo ? `É verdadeiro. Nenhum número de 2 a ${N - 1} divide ${N}, então ele só tem os divisores 1 e ${N}.` : `É falso. ${N} é divisível por ${d} (${N} = ${d} × ${N / d}). Número primo só tem dois divisores: 1 e ele mesmo.`,
      };
    },
  },
];
