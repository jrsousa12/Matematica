// Ajuda dos testes de imagem (não é teste): monta SVG de teste. extra = bytes de comentário a mais (para pesar).
export function svgTeste({ largura = 400, altura = 300, extra = 0, dentro = '', abre = '' } = {}) {
  const peso = extra ? `<!-- ${'x'.repeat(extra)} -->` : '';
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Triângulo" ${abre}>`
    + `<rect width="100%" height="100%" fill="#fff"/><polygon points="20,200 200,200 20,60" fill="#e0f2fe" stroke="#1e293b"/>`
    + `<text x="30" y="190" font-size="14" font-family="sans-serif">3 cm</text>${dentro}${peso}</svg>\n`);
}
