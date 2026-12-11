// Modelos da habilidade 9N1.2 (compor e decompor números decimais).
import { dec } from '../util.mjs';

const NOMES = ['décimos', 'centésimos', 'milésimos'];

export default [
  {
    nome: 'compor-decimal', habilidade: '9N1.2', tipo: 'multipla_escolha', dificuldade: 'facil',
    descricao: 'Qual número é a + 0,b + 0,0c? A certa é a,bc; os erros trocam a posição dos algarismos.',
    gerar(r) {
      const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9);
      if (b === c) return null;
      return {
        enunciado: `Qual número é igual a ${a} + 0,${b} + 0,0${c}?`, certa: `${a},${b}${c}`, conta: `${a} + 0,${b} + 0,0${c}`,
        erros: r.embaralhar([
          { texto: `${a},${c}${b}`, motivo: `Trocou a ordem: ${b} são décimos (primeira casa) e ${c} são centésimos (segunda casa).` },
          { texto: `${a},0${b}${c}`, motivo: `Colocou os algarismos uma casa mais à direita. ${b} décimos ficam na primeira casa depois da vírgula.` },
          { texto: `${a}${b},${c}`, motivo: `Tratou ${b} décimos como ${b} dezenas. Décimos ficam depois da vírgula.` },
        ]),
        acerto: `${a} unidades, ${b} décimos e ${c} centésimos formam ${a},${b}${c}.`,
        erro: `Escreva cada parte na sua casa: ${a} nas unidades, ${b} nos décimos (0,${b}) e ${c} nos centésimos (0,0${c}). Juntos: ${a},${b}${c}.`,
      };
    },
  },
  {
    nome: 'valor-posicional-decimal', habilidade: '9N1.2', tipo: 'numerica', dificuldade: 'media', forma: 'decimal',
    descricao: 'Valor de um algarismo depois da vírgula (décimos, centésimos ou milésimos), em número com algarismos diferentes.',
    gerar(r) {
      const d = r.embaralhar([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), pos = r.int(1, 3), alvo = d[1 + pos], inteiro = `${d[0]}${d[1]}`;
      const numero = `${inteiro},${d.slice(2).join('')}`;
      const outros = [[String(alvo), 'Esse é o algarismo, não o valor que ele tem na posição em que está.'],
        ...[1, 2, 3].filter((k) => k !== pos).map((k) => [dec(alvo, k), `${dec(alvo, k)} seria o valor se o ${alvo} estivesse nos ${NOMES[k - 1]}, mas ele está nos ${NOMES[pos - 1]}.`])];
      return {
        enunciado: `No número ${numero}, qual é o valor do algarismo ${alvo}? Escreva como número decimal.`, certa: dec(alvo, pos),
        erros: outros.map(([texto, motivo]) => ({ texto, motivo })),
        acerto: `O ${alvo} está na casa dos ${NOMES[pos - 1]}, então vale ${dec(alvo, pos)}.`,
        erro: `Depois da vírgula, as casas são décimos, centésimos e milésimos. No número ${numero}, o ${alvo} está nos ${NOMES[pos - 1]}: vale ${dec(alvo, pos)}.`,
      };
    },
  },
];
