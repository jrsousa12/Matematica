// Modelos da habilidade 9N2.3 (porcentagem).
import { dec, reais } from '../util.mjs';

export default [
  {
    nome: 'porcentagem-de-um-valor', habilidade: '9N2.3', tipo: 'numerica', dificuldade: 'media',
    descricao: 'Quanto é p% de N? (p múltiplo de 5 e N múltiplo de 20, resultado inteiro).',
    gerar(r) {
      const p = r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]), N = 20 * r.int(2, 20), v = (p * N) / 100;
      return {
        enunciado: `Quanto é ${p}% de ${N}?`, certa: String(v), conta: `${p}% × ${N}`,
        erros: r.embaralhar([
          { texto: dec(p * N, 1), motivo: `Dividiu por 10 em vez de 100. ${p}% é ${p} dividido por 100.` },
          { texto: String(N - v), motivo: `Calculou o que sobra (${N} − ${v}), e não ${p}% de ${N}.` },
          { texto: String(p + N), motivo: `Somou ${p} com ${N}. Porcentagem de um valor é uma multiplicação: ${p}% × ${N}.` },
          { texto: dec(p * N, 3), motivo: `Dividiu por 1000. ${p}% é ${p} dividido por 100.` },
        ]),
        acerto: `${p}% de ${N} = ${p} ÷ 100 × ${N} = ${v}.`,
        erro: `${p}% é ${p} dividido por 100. Então ${p}% de ${N} = ${p} ÷ 100 × ${N} = ${v}.`,
      };
    },
  },
  {
    nome: 'preco-com-desconto', habilidade: '9N2.3', tipo: 'multipla_escolha', dificuldade: 'media', contextualizada: true,
    descricao: 'Preço final de um produto com desconto de p%; os erros são tirar p reais, dar só o desconto e acrescentar.',
    gerar(r) {
      const p = r.pick([5, 10, 15, 20, 25, 30, 40, 50]), N = 20 * r.int(3, 20), desc = (p * N) / 100, final = N - desc;
      const [obj, art] = r.pick([['uma mochila', 'a mochila'], ['um tênis', 'o tênis'], ['uma camiseta', 'a camiseta'], ['um fone de ouvido', 'o fone'], ['uma bola', 'a bola']]);
      return {
        enunciado: `Uma loja vende ${obj} por ${reais(N * 100)}. Na liquidação, o preço tem ${p}% de desconto. Quanto custa ${art} na liquidação?`,
        certa: reais(final * 100), conta: `${N} - ${p}% × ${N}`,
        erros: r.embaralhar([
          { texto: reais((N - p) * 100), motivo: `Tirou ${p} reais, mas o desconto é de ${p}% do preço, e não de ${p} reais.` },
          { texto: reais(desc * 100), motivo: `${reais(desc * 100)} é o valor do desconto. O preço na liquidação é o preço original menos o desconto.` },
          { texto: reais((N + desc) * 100), motivo: `Somou o desconto ao preço, como se fosse um aumento. Desconto diminui o preço.` },
        ]),
        acerto: `${p}% de ${N} = ${desc}. Preço final: ${N} − ${desc} = ${final}, ou seja, ${reais(final * 100)}.`,
        erro: `Calcule o desconto: ${p}% de ${N} = ${desc}. Depois subtraia do preço: ${N} − ${desc} = ${final}.`,
      };
    },
  },
];
