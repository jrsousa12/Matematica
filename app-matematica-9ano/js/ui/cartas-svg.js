// Imagem das cartas colecionáveis (F7.6): uma cena por pessoa, ligada ao que ela fez (sem rosto, decisão do professor).
// O campo `desenho` de js/data/cartas.json diz qual desenho de js/ui/colecao/ usar. Sem acabamento = bloqueada (cadeado).

import { svgDaCarta, SVG_BLOQUEADA, comoImagem, comoDesenhoVivo } from './colecao/desenhar.js';

export const enderecoCarta = (carta, acabamento) => comoImagem(acabamento ? svgDaCarta(carta.desenho, acabamento) : SVG_BLOQUEADA);

export const cartaViva = (carta, acabamento) => comoDesenhoVivo(svgDaCarta(carta.desenho, acabamento), 'colecao-viva colecao-viva--carta');

export const desenhoCarta = (carta, acabamento, tamanho = 84) =>
  `<img src="${enderecoCarta(carta, acabamento)}" alt="" width="${tamanho}" height="${tamanho}" class="carta__imagem" decoding="async">`;
