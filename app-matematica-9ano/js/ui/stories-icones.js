// Ícones dos stories — Opção B v3 (Cartoon Moderno, traço fino, 48 x 48).
// Reaproveita os do app (icones-ilustrados.js) e traz os 7 exclusivos de stories na mesma família.
import { NOMES_ILUSTRADOS, brilho, caixa, estrela, forma, iconeIlustrado, quadro, risco, sombra } from './icones-ilustrados.js';

const SO_STORIES = {
  trofeu:
    risco('M13 10.5H6.8c0 8 3.2 12 9 12M35 10.5h6.2c0 8-3.2 12-9 12', 'mo', 4.4) +
    risco('M13 10.5H6.8c0 8 3.2 12 9 12M35 10.5h6.2c0 8-3.2 12-9 12', '', 1.6) +
    forma('M12.5 5h23v12.5c0 8-5 13-11.5 13s-11.5-5-11.5-13V5z', 'am', 1.85) +
    sombra('M28 5h7.5v12.5c0 8-5 13-11.5 13 4.8-5.2 5.4-15.2 4-25.5z', 0.14) +
    forma('M20.5 30.5h7v6.5h-7z', 'mo', 1.65) +
    caixa(12.5, 37, 23, 7, 'ro', 3) +
    brilho('M16.5 40.5h8', 1.4, 0.48) +
    estrela(24, 17, 6.2, 'br', 1.4) +
    brilho('M16.5 9v8', 1.55, 0.85),

  prancheta:
    caixa(7.5, 7, 33, 37, 'la', 5) +
    caixa(12, 12.5, 24, 27, 'br', 3) +
    sombra('M29.5 13h5.5v25.5h-8.5c3.8-7.2 4.2-17.2 3-25.5z', 0.08) +
    caixa(16.5, 3.5, 15, 8.5, 'cz', 4) +
    risco('M15.8 21.2l2.2 2.2 4.2-4.2M15.8 30.7l2.2 2.2 4.2-4.2', 've', 2.4) +
    risco('M26.5 21.5h5.5M26.5 31h5.5', 'cz', 2.1) +
    brilho('M20 7h8', 1.4, 0.72),

  envio:
    caixa(5, 24.5, 38, 18.5, 'ci', 5) +
    sombra('M33.5 25h5.5a3.5 3.5 0 0 1 3.5 3.5v10a3.5 3.5 0 0 1-3.5 3.5h-9c4-4.8 4.8-11 3.5-17z', 0.13) +
    risco('M13.5 34.5h21', '', 2.1) +
    forma('M24 3.5l12.5 13h-7.2v12.5H18.7V16.5h-7.2z', 'am', 1.85) +
    sombra('M24 4l11.5 12h-6.2v12H24z', 0.1) +
    brilho('M22.5 8.5l-5.5 5.8', 1.55, 0.85),

  grafico:
    caixa(4.5, 5.5, 39, 37, 'br', 5.5) +
    caixa(9.5, 24.5, 7.5, 12.5, 'ci', 2.5) +
    caixa(20.2, 17.5, 7.5, 19.5, 've', 2.5) +
    caixa(31, 10.5, 7.5, 26.5, 'ro', 2.5) +
    risco('M7.5 37h33', '', 1.65) +
    brilho('M33.8 14.5v7.5', 1.4, 0.65) +
    brilho('M23 21.5v5.5', 1.4, 0.65),

  calendario:
    caixa(5, 8.5, 38, 34.5, 'br', 5.5) +
    forma('M5 18.5v-5a5 5 0 0 1 5-5h28a5 5 0 0 1 5 5v5z', 'co', 1.85) +
    risco('M15.5 4.5v7.5M32.5 4.5v7.5', '', 2.5) +
    sombra('M35.5 19h6.5v19a4 4 0 0 1-4 4h-6c3.8-6.5 4.5-15 3.5-23z', 0.08) +
    estrela(24, 30.5, 8.5, 'am', 1.55) +
    brilho('M10 12.5h5', 1.45, 0.6),

  lapis:
    forma('M6 42l3.2-12.5L31 7.7l9.3 9.3L18.5 38.8z', 'am', 1.85) +
    sombra('M35 12.5L40 17.5 18.5 38.8l-5-5z', 0.14) +
    forma('M31 7.7l3.2-3.2a4.2 4.2 0 0 1 6 0l3.3 3.3a4.2 4.2 0 0 1 0 6L40.3 17z', 'co', 1.75) +
    forma('M6 42l3.2-12.5 9.3 9.3z', 'br', 1.7) +
    forma('M6 42l1.6-6 4.4 4.4z', '', 1.4) +
    brilho('M13.5 27.5L29.5 11.5', 1.65, 0.85),

  estrela:
    estrela(24, 25, 20.5, 'am', 1.85) +
    sombra('M24 37.5l12.5 4.8-2.8-13.5 9.5-8.8-8.5-1.4c1 8.5-2.8 14.5-10.7 18.9z', 0.13) +
    brilho('M22 12l-3.2 6.2-5.8 1.4', 1.65, 0.9)
};

const MESMO = { escudo: 'chefao' };

export function iconeStory(nome, classe) {
  const doApp = MESMO[nome] || nome;
  if (NOMES_ILUSTRADOS.includes(doApp)) return iconeIlustrado(doApp, classe);
  return quadro(SO_STORIES[nome] || SO_STORIES.estrela, classe);
}
