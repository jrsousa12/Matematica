// Astronauta dentro da página (P4b): deixa o SVG de uma pose pronto para ser colado no HTML. Função pura, sem tela.
// Cada cópia ganha um prefixo nos ids (e nas referências a eles), senão duas cópias na mesma página brigam pelos degradês.

export const NOME_POSE = (pose) => `astronauta-${pose}.svg`;

export function prepararSvg(texto, uid) {
  return String(texto)
    .replace(/<\?xml[^>]*\?>/, '')
    .replace(/\sid="([^"]+)"/g, ` id="${uid}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${uid}-$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${uid}-$1"`)
    .replace(/<svg /, '<svg aria-hidden="true" focusable="false" ');
}

// O balão da Início fica aberto por 5 s (decisão 4 da P4).
export const SEGUNDOS_BALAO = 5;
