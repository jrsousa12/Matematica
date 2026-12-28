// Ícones dos stories: os do app inteiro (icones-ilustrados.js) e, aqui, os que só os stories usam, no mesmo estilo.
// O tamanho vem da classe.
import { NOMES_ILUSTRADOS, bola, brilho, caixa, estrela, forma, iconeIlustrado, quadro, risco, sombra } from './icones-ilustrados.js';

const SO_STORIES = {
  trofeu: risco('M13 10H6c0 9 3 13 10 13M35 10h7c0 9-3 13-10 13', 'am', 5) + risco('M13 8H4c0 11 4 16 12 17M35 8h9c0 11-4 16-12 17', '', 2)
    + forma('M12 5h24v13c0 8-5 13-12 13s-12-5-12-13z', 'am') + sombra('M29 5h7v13c0 8-5 13-12 13 5-6 6-16 5-26z') + forma('M21 31h6v6h-6z', 'mo')
    + caixa(13, 37, 22, 7, 'ro', 2) + estrela(23, 17, 6, 'br', 1.8) + brilho('M16 9v9'),
  prancheta: caixa(8, 7, 32, 37, 'la', 4) + caixa(12, 12, 24, 28, 'br', 2) + sombra('M30 12h6v28h-9c4-8 4-19 3-28z', 0.12)
    + caixa(17, 3, 14, 8, 'cz', 3) + risco('M16 20l2 2 4-4M16 30l2 2 4-4', 've', 3) + risco('M26 21h6M26 31h6', 'cz', 2.6),
  envio: caixa(5, 25, 38, 18, 'ci', 4) + sombra('M34 25h5a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-9c4-5 5-12 4-18z') + risco('M14 35h20', '', 3)
    + forma('M24 3l12 13h-7v13H19V16h-7z', 'am') + brilho('M23 8l-6 6'),
  grafico: caixa(4, 5, 40, 38, 'br', 5) + caixa(10, 25, 7, 12, 'ci', 1.5) + caixa(20.5, 18, 7, 19, 've', 1.5) + caixa(31, 11, 7, 26, 'ro', 1.5)
    + risco('M8 37h32', '', 2.4) + brilho('M33.5 15v8', 1.6, 0.6),
  calendario: caixa(5, 8, 38, 35, 'br', 5) + forma('M5 18v-5a5 5 0 0 1 5-5h28a5 5 0 0 1 5 5v5z', 'co') + risco('M15 4v8M33 4v8', '', 3.4)
    + sombra('M36 18h7v20a5 5 0 0 1-5 5h-6c4-7 5-16 4-25z', 0.12) + estrela(24, 30, 8.5, 'am'),
  lapis: forma('M6 42l3-12L31 8l9 9-22 22z', 'am') + sombra('M35.5 12.5L40 17 18 39l-4.5-4.5z') + forma('M31 8l3-3a4 4 0 0 1 6 0l3 3a4 4 0 0 1 0 6l-3 3z', 'co')
    + forma('M6 42l3-12 9 9z', 'br') + forma('M6 42l1.5-5.5 4 4z', '') + brilho('M14 28L30 12'),
  estrela: estrela(24, 25, 21, 'am', 2.4) + sombra('M24 38l13 5-3-14 10-9-9-1.5c1 9-3 15-11 19.5z', 0.16) + brilho('M22 12l-3 6-6 1.5')
};

const MESMO = { escudo: 'chefao' }; // nome do story (js/motor/stories.js) e o desenho do app

export function iconeStory(nome, classe) {
  const doApp = MESMO[nome] || nome;
  if (NOMES_ILUSTRADOS.includes(doApp)) return iconeIlustrado(doApp, classe);
  return quadro(SO_STORIES[nome] || SO_STORIES.estrela, classe);
}
