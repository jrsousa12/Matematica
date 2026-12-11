// Modelos da habilidade 9N1.4 (comparar e ordenar números racionais).
import { dec } from '../util.mjs';

export default [
  {
    nome: 'numero-entre-dois-decimais', habilidade: '9N1.4', tipo: 'multipla_escolha', dificuldade: 'media',
    descricao: 'Qual número está entre i,a e i,(a+1)? A certa é i,a seguido de um centésimo; os erros são os limites e números fora.',
    gerar(r) {
      const i = r.int(0, 3), a = r.int(1, 8), m = r.int(1, 9), lo = `${i},${a}`, hi = `${i},${a + 1}`;
      const f = (x) => `${i},${x}`;
      return {
        enunciado: `Qual dos números abaixo está entre ${lo} e ${hi}?`, certa: f(`${a}${m}`),
        erros: r.embaralhar([
          { texto: hi, motivo: `${hi} é um dos limites, e não um número entre eles.` },
          { texto: f(`${a + 1}${m}`), motivo: `${f(`${a + 1}${m}`)} é maior que ${hi}: passou do limite de cima.` },
          { texto: f(`${a - 1}${m}`), motivo: `${f(`${a - 1}${m}`)} é menor que ${lo}: ficou abaixo do limite de baixo.` },
          { texto: f(`0${a}`), motivo: `${f(`0${a}`)} é menor que ${lo}: o ${a} está nos centésimos, e não nos décimos.` },
        ]),
        acerto: `${lo} = ${f(`${a}0`)} e ${hi} = ${f(`${a + 1}0`)}. O número ${f(`${a}${m}`)} fica entre eles.`,
        erro: `Escreva os limites com duas casas: ${f(`${a}0`)} e ${f(`${a + 1}0`)}. Só ${f(`${a}${m}`)} está entre eles.`,
      };
    },
  },
];
