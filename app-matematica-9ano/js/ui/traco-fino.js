// Linha fina e escura nos desenhos dos ícones (28/12/2026, escolha do professor): a grossura escrita no desenho vira conta com
// os tokens --traco-peca (contorno de peça colorida) e --traco-sinal (risco que é o próprio desenho: sinais de conta, eixos).
// Visual sem esses tokens, ou alto contraste (valor 1), mostra a grossura original. Sombras transparentes não mudam.

const PECA = /<(?:path|circle|rect|ellipse|g)\b[^>]*stroke="var\(--ic-contorno[^>]*>/g;
const valor = (peca, nome) => peca.match(new RegExp(` ${nome}="([^"]*)"`))?.[1];

// Contorno por baixo de um risco colorido com o mesmo caminho: devolve a grossura do risco, que não muda.
function riscoDeCima(peca, resto) {
  const seguinte = resto.match(/^<path[^>]*>/)?.[0];
  return seguinte && valor(seguinte, 'd') === valor(peca, 'd') ? Number(valor(seguinte, 'stroke-width')) : 0;
}

export const afinar = (svg) => svg.replace(PECA, (peca, onde) => {
  const largura = Number(valor(peca, 'stroke-width'));
  if (!largura || valor(peca, 'stroke-opacity')) return peca;
  const vazia = valor(peca, 'fill') === 'none';
  const base = vazia ? riscoDeCima(peca, svg.slice(onde + peca.length)) : 0;
  const token = vazia && !base ? '--traco-sinal' : '--traco-peca';
  const conta = `calc(${base}px + ${Number((largura - base).toFixed(2))}px * var(${token}, 1))`;
  return peca.replace(/ stroke-width="[^"]*"/, ` style="stroke-width:${conta}"`);
});
