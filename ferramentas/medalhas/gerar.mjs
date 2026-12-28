// Transforma o desenho das medalhas (materiais/medalhas-v3-3/conquistas-desenho.mjs, que monta cada SVG em camadas) em SVG pronto
// e enxuto, um arquivo por grupo, para o app não refazer a montagem no celular. Funções puras.

// Quadro parado das bolinhas que giram na "Céu completo": lugar e opacidade no começo da volta. data-parado vira transform no app.
function comQuadroParado(svg) {
  const orbe = /<g><g opacity="[01]"><animate attributeName="opacity" dur="([\d.]+)s"[^>]*begin="-([\d.]+)s" values="([^"]*)"([\s\S]*?)<animateMotion([^>]*)path="M ([\d.]+) 0 A [\d.]+ ([\d.]+) /g;
  return svg.replace(orbe, (tudo, dur, inicio, valores, _meio, _antes, rx, ry) => {
    const volta = Number(inicio) / Number(dur), angulo = 2 * Math.PI * volta;
    const opacidade = valores.split(';')[volta < 0.5 ? 0 : 2];
    const lugar = `translate(${(rx * Math.cos(angulo)).toFixed(1)} ${(ry * Math.sin(angulo)).toFixed(1)})`;
    return tudo.replace(/^<g><g opacity="[01]">/, `<g data-parado="${lugar}"><g opacity="${opacidade}">`);
  });
}

// "§" no lugar do começo de cada id: o app troca por um número a cada uso, e duas medalhas iguais na tela não brigam.
function comIdsCurtos(svg) {
  const ids = [...new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))];
  const novo = new Map(ids.map((id, i) => [id, `§${i.toString(36)}`]));
  return svg.replace(/ id="([^"]+)"/g, (_, id) => ` id="${novo.get(id)}"`).replace(/url\(#([^)]+)\)|href="#([^"]+)"/g, (t, a, b) => {
    if (!novo.has(a ?? b)) throw new Error(`desenho usa "${a ?? b}", que não existe`);
    return t.replace(a ?? b, novo.get(a ?? b));
  });
}

export function enxugar(svg) {
  const limpo = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/\s*\n\s*/g, ' ').replace(/>\s+</g, '><').replace(/\s+(\/?>)/g, '$1')
    .replace(/<text\b[^>]*>/g, (t) => t.replace(/ font-family="[^"]*"/, ' class="conquista__numero"').replace(/ font-weight="[^"]*"/, '')); // a letra do app
  return comIdsCurtos(comQuadroParado(limpo.trim()));
}

// { constancia: 'texto do arquivo', ... }
export function arquivosDasMedalhas(desenhar, grupos) {
  return Object.fromEntries(grupos.map(({ id: grupo, ids }) => [grupo, `// Gerado por ferramentas/gerar-medalhas.mjs a partir de materiais/medalhas-v3-3/. Não editar à mão.
export default {
${ids.map((id) => `  ${id}: '${enxugar(desenhar(id))}'`).join(',\n')}
};
`]));
}
