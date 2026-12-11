// Modelos da habilidade 9N1.9 (converter fração, decimal e porcentagem).
import { frac, dec, mdc } from '../util.mjs';

// n/d como decimal exato (denominadores que dividem 1000), sem zeros sobrando no fim.
const exato = (n, d, mais = 0) => dec(Math.round((n * 1000) / d) * 10 ** mais, 3 + mais).replace(/0+$/, '').replace(/,$/, '');

export default [
  {
    nome: 'fracao-para-decimal', habilidade: '9N1.9', tipo: 'multipla_escolha', dificuldade: 'media',
    descricao: 'Escrever uma fração (denominador 2, 4, 5, 8, 10, 20, 25 ou 50) como número decimal.',
    gerar(r) {
      const d = r.pick([2, 4, 5, 8, 10, 20, 25, 50]), n = r.int(1, d - 1);
      if (mdc(n, d) !== 1) return null;
      const certa = exato(n, d);
      return {
        enunciado: `Qual é a forma decimal da fração ${frac(n, d)}?`, certa, conta: `${n}/${d}`,
        erros: r.embaralhar([
          { texto: `${n},${d}`, motivo: `Colocou a vírgula entre o numerador e o denominador. Uma fração é uma divisão: ${n} ÷ ${d}.` },
          { texto: `0,${n}${d}`, motivo: `Escreveu o numerador e o denominador depois da vírgula. A forma decimal vem da divisão ${n} ÷ ${d}.` },
          { texto: exato(n, d, 1), motivo: `A vírgula está uma casa à esquerda do lugar certo. Confira: ${certa} × ${d} deve dar ${n}.` },
          { texto: exato(d - n, d), motivo: `Calculou o que falta para chegar a 1 (${d - n}/${d}), e não a fração ${n}/${d}.` },
        ]),
        acerto: `${n} ÷ ${d} = ${certa}.`,
        erro: `A fração é uma divisão: ${n} ÷ ${d} = ${certa}.`,
      };
    },
  },
  {
    nome: 'decimal-para-porcentagem', habilidade: '9N1.9', tipo: 'numerica', dificuldade: 'facil',
    descricao: 'Escrever um decimal com duas casas (ex.: 0,35) como porcentagem; resposta só com o número.',
    gerar(r) {
      const k = r.int(5, 95);
      if (k % 10 === 0) return null;
      return {
        enunciado: `Escreva ${dec(k, 2)} como porcentagem. Responda só com o número, sem o símbolo %.`, certa: String(k), conta: `${dec(k, 2)} × 100`,
        erros: [
          { texto: dec(k, 1), motivo: `Multiplicou por 10 em vez de 100. Para passar de decimal para porcentagem, multiplique por 100.` },
          { texto: String(k * 10), motivo: `Multiplicou por 1000. Para passar de decimal para porcentagem, multiplique por 100.` },
          { texto: dec(k, 2), motivo: `Só trocou a vírgula pelo símbolo %. É preciso multiplicar por 100: ${dec(k, 2)} = ${k}%.` },
        ],
        acerto: `${dec(k, 2)} × 100 = ${k}, então ${dec(k, 2)} = ${k}%.`,
        erro: `Para passar de decimal para porcentagem, multiplique por 100: ${dec(k, 2)} × 100 = ${k}%.`,
      };
    },
  },
];
