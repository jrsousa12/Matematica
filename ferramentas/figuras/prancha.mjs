// Prancha de referência para o Gemini (Fase 6, passo 6.1b2): uma folha com um exemplo de cada família de molde do motor de figuras,
// em imagem WebP (materiais/para-gemini/prancha-de-referencia.webp). Anexada ao pedido, mostra o estilo das figuras do app:
// traço limpo, poucas cores, rótulos grandes, legível em preto e branco. Comando: node ferramentas/figuras/figura.mjs prancha
// montarPrancha() devolve o HTML e a lista de famílias; fotografarPrancha() confere o texto da página e tira a foto com o Chromium.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { MOLDES, desenhar } from '../../app-matematica-9ano/js/figuras/figuras.js';
import { chromium } from '../cobertura/navegador.mjs';

export const LARGURA = 1000;
export const FAMILIAS = [
  ['Triângulos, polígonos e retângulos', ['triangulo', 'poligono', 'retangulo']],
  ['Ângulos, retas e circunferência', ['angulo', 'paralelas_transversal', 'tales', 'circunferencia']],
  ['Pitágoras e semelhança', ['pitagoras', 'relacoes_metricas', 'semelhantes']],
  ['Números e frações', ['reta_numerica', 'fracao_pizza', 'fracao_barra']],
  ['Gráficos e tabelas', ['grafico_colunas', 'grafico_linhas', 'grafico_setores', 'tabela', 'pictograma']],
  ['Sólidos e planificações', ['solido', 'planificacao']],
  ['Plano cartesiano e malha', ['plano_cartesiano', 'malha_quadriculada']],
  ['Álgebra e padrões', ['balanca', 'sequencia']],
];

const CSS = `body{font-family:system-ui,sans-serif;margin:0;padding:16px;width:${LARGURA - 32}px;background:#fff;color:#1b2333}
h1{font-size:22px;margin:0 0 4px}p.sub{margin:0 0 14px;font-size:13px;color:#445}h2{font-size:16px;margin:16px 0 6px;border-bottom:2px solid #1b2333}
.g{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.c{border:1px solid #bbc;border-radius:8px;padding:6px;background:#fff}
.c b{display:block;font-size:12px;margin-bottom:2px}.c svg{width:100%;height:auto;max-height:300px}`;

export function montarPrancha() {
  const blocos = FAMILIAS.map(([nome, moldes]) => `<h2>${nome}</h2><div class="g">${moldes.map((m) => {
    const r = desenhar({ molde: m, dados: MOLDES[m].exemplo });
    if (r.erros.length) throw new Error(`molde ${m} sem desenho: ${r.erros.join('; ')}`);
    return `<div class="c"><b>${m}</b>${r.svg}</div>`;
  }).join('')}</div>`).join('');
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Prancha de referência</title><style>${CSS}</style></head><body>`
    + `<h1>Prancha de referência: estilo das figuras do app</h1><p class="sub">Traço limpo, poucas cores, rótulos grandes, legível em preto e branco, fundo branco.</p>${blocos}</body></html>`;
  return { html, familias: FAMILIAS };
}

// Passa a foto (PNG) por um canvas para sair em WebP; roda dentro da página, por isso vai como texto.
const PARA_WEBP = `async (base64) => {
  const imagem = await createImageBitmap(await (await fetch('data:image/png;base64,' + base64)).blob());
  const tela = document.createElement('canvas'); tela.width = imagem.width; tela.height = imagem.height;
  tela.getContext('2d').drawImage(imagem, 0, 0);
  const blob = await new Promise((ok) => tela.toBlob(ok, 'image/webp', 0.85));
  return await new Promise((ok) => { const l = new FileReader(); l.onload = () => ok(String(l.result).split(',')[1]); l.readAsDataURL(blob); });
}`;

// Famílias e moldes que não aparecem no texto da página.
export const textosQueFaltam = (texto, familias) => familias.flatMap(([nome, moldes]) => [nome, ...moldes]).filter((t) => !texto.includes(t));

// Tira a foto e grava em destino. Antes, confere pelo texto da página que toda família e todo molde aparecem. Devolve { bytes, largura, altura }.
export async function fotografarPrancha(destino) {
  const { html, familias } = montarPrancha();
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage({ viewport: { width: LARGURA, height: 800 } });
    await pagina.setContent(html);
    const texto = await pagina.evaluate('document.body.innerText');
    const falta = textosQueFaltam(texto, familias);
    if (falta.length) throw new Error(`a prancha não mostra: ${falta.join(', ')}`);
    const png = await pagina.screenshot({ fullPage: true });
    const webp = Buffer.from(await pagina.evaluate(`(${PARA_WEBP})(${JSON.stringify(png.toString('base64'))})`), 'base64');
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, webp);
    return { bytes: webp.length, largura: webp.readUIntLE(24, 3) + 1 };
  } finally { await navegador.close(); }
}
