// Modelos da habilidade 9N2.4 (problemas de MMC e MDC). A resposta é calculada com mmc e mdc de util.mjs.
import { mdc, mmc } from '../util.mjs';

const PAR = (r) => { const a = r.int(4, 30), b = r.int(4, 30), g = mdc(a, b); return a < b && g > 1 && mmc(a, b) !== a * b && mmc(a, b) <= 200 ? { a, b, g, m: mmc(a, b) } : null; };

export default [
  {
    nome: 'problema-de-mmc-encontro', habilidade: '9N2.4', tipo: 'numerica', dificuldade: 'media', contextualizada: true,
    descricao: 'Dois eventos que se repetem de a em a e de b em b: depois de quanto tempo coincidem de novo (MMC).',
    gerar(r) {
      const s = PAR(r);
      if (!s) return null;
      const { a, b, g, m } = s;
      const [cena, un] = r.pick([
        [`Dois ônibus saem juntos de um terminal. Um sai a cada ${a} minutos e o outro a cada ${b} minutos. Depois de quantos minutos eles saem juntos de novo?`, 'minutos'],
        [`Duas luzes de um letreiro acendem juntas agora. Uma acende a cada ${a} segundos e a outra a cada ${b} segundos. Depois de quantos segundos elas acendem juntas outra vez?`, 'segundos'],
        [`Ana toma um remédio a cada ${a} horas e outro a cada ${b} horas. Ela tomou os dois juntos agora. Depois de quantas horas tomará os dois juntos de novo?`, 'horas'],
      ]);
      return {
        enunciado: cena, certa: String(m), conta: `${a} × ${b} ÷ ${g}`,
        erros: [
          { texto: String(a * b), motivo: `${a * b} é um momento em que os dois coincidem, mas não o primeiro. Procure o menor múltiplo comum de ${a} e ${b}.` },
          { texto: String(g), motivo: `${g} é o maior divisor comum (MDC). Aqui se pede o menor múltiplo comum (MMC).` },
          { texto: String(a + b), motivo: `Somou os dois tempos. O encontro acontece no menor número que é múltiplo de ${a} e de ${b}.` },
        ],
        acerto: `O menor múltiplo comum de ${a} e ${b} é ${m}: eles se encontram de novo depois de ${m} ${un}.`,
        erro: `Liste os múltiplos de ${a} e de ${b} e ache o menor que aparece nos dois: é ${m}. Resposta: ${m} ${un}.`,
      };
    },
  },
  {
    nome: 'problema-de-mdc-grupos-iguais', habilidade: '9N2.4', tipo: 'numerica', dificuldade: 'media', contextualizada: true,
    descricao: 'Formar o maior número possível de grupos iguais sem sobrar ninguém (MDC).',
    gerar(r) {
      const a = r.int(12, 96), b = r.int(12, 96), g = mdc(a, b);
      if (a >= b || g < 4 || g === a) return null;
      const [x, y, grupo] = r.pick([['meninas', 'meninos', 'equipes'], ['lápis', 'canetas', 'kits'], ['bolas azuis', 'bolas vermelhas', 'caixas']]);
      return {
        enunciado: `Uma professora tem ${a} ${x} e ${b} ${y}. Ela quer formar o maior número possível de ${grupo} iguais, com o mesmo número de ${x} e de ${y} em cada uma, sem sobrar nenhum. Quantas ${grupo} ela vai formar?`,
        certa: String(g),
        erros: [
          { texto: String(a / g + b / g), motivo: `${a / g + b / g} é quantos itens há em cada grupo (${a / g} + ${b / g}), e não quantos grupos.` },
          { texto: String(mmc(a, b)), motivo: `${mmc(a, b)} é o MMC. Para repartir sem sobrar e no maior número de grupos, usa-se o MDC.` },
          { texto: String(b - a), motivo: `Subtraiu as quantidades. O número de grupos é o maior divisor comum de ${a} e ${b}.` },
        ],
        acerto: `O MDC de ${a} e ${b} é ${g}. Ela forma ${g} ${grupo}, cada uma com ${a / g} ${x} e ${b / g} ${y}.`,
        erro: `O maior número que divide ${a} e ${b} ao mesmo tempo é ${g} (MDC). Serão ${g} ${grupo}.`,
      };
    },
  },
];
