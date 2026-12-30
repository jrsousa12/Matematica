// Motor de figuras: catálogo (FIGURAS.md) e medição dos desenhos. Usado por figura.mjs e conferir-figuras.mjs.
// O catálogo é gerado: não editar à mão. Cada molde leva uma "impressão digital" do desenho do exemplo;
// se o desenho mudar, o catálogo fica desatualizado e o conferidor avisa (mudança visual sempre de propósito).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRUPOS, MOLDES, desenhar } from '../../app-matematica-9ano/js/figuras/figuras.js';
import { largura } from '../../app-matematica-9ano/js/figuras/pecas.js';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '../..');
export const ARQ_CATALOGO = join(RAIZ, 'ferramentas/figuras/FIGURAS.md');
const DADOS = join(RAIZ, 'app-matematica-9ano/js/data');
const PASTAS_2027 = ['questoes', 'licoes', 'olimpiadas'].map((p) => join(RAIZ, 'conteudo-2027', p));

export const impressao = (svg) => createHash('sha1').update(svg).digest('hex').slice(0, 8);

// Toda figura usada no conteúdo: qualquer objeto com "molde" dentro dos JSON de dados (lições e questões).
export function figurasDoConteudo() {
  const achadas = [];
  const andar = (v, onde) => {
    if (Array.isArray(v)) v.forEach((x, i) => andar(x, `${onde}[${i}]`));
    else if (v && typeof v === 'object') {
      if (typeof v.molde === 'string' && 'dados' in v) achadas.push({ onde, fig: v });
      else Object.entries(v).forEach(([k, x]) => andar(x, v.id ? `${v.id}.${k}` : `${onde}.${k}`));
    }
  };
  [DADOS, ...PASTAS_2027].filter(existsSync).forEach((dir) => readdirSync(dir).filter((f) => f.endsWith('.json'))
    .forEach((f) => andar(JSON.parse(readFileSync(join(dir, f), 'utf8')), f)));
  return achadas;
}

export function gerarCatalogo() {
  const usos = {};
  figurasDoConteudo().forEach(({ fig }) => { usos[fig.molde] = (usos[fig.molde] ?? 0) + 1; });
  const L = ['# Catálogo de figuras (gerado por `node ferramentas/figuras/figura.mjs catalogo`: não editar)', '',
    `${Object.keys(MOLDES).length} moldes. Achar um molde: \`node ferramentas/figuras/figura.mjs buscar <palavra>\`. `
    + 'Ver o desenho: `figura.mjs ver <molde>`. Como usar e como criar um molde novo: `ferramentas/figuras/LEIA.md`.', ''];
  GRUPOS.forEach(([nome, grupo]) => {
    L.push(`## ${nome}`, '');
    Object.entries(grupo).forEach(([chave, m]) => {
      const svg = desenhar({ molde: chave, dados: m.exemplo }).svg;
      L.push(`### \`${chave}\` (${m.habilidades.join(', ')}; usado ${usos[chave] ?? 0}x; impressão ${impressao(svg)})`, '', m.resumo, '');
      Object.entries(m.campos).forEach(([c, t]) => L.push(`- \`${c}\`: ${t}`));
      L.push('', `Exemplo: \`${JSON.stringify({ molde: chave, dados: m.exemplo })}\``, '');
    });
  });
  return L.join('\n');
}

// Caixas de texto de um SVG (fora dos <svg> aninhados) e o tamanho do viewBox. Mesma estimativa de largura do motor.
export function medir(svg) {
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), W = Number(vb?.[1]), H = Number(vb?.[2]);
  const caixas = [];
  let prof = 0;
  const re = /<svg\b|<\/svg>|<text([^>]*)>([^<]*)<\/text>/g;
  let m;
  while ((m = re.exec(svg))) {
    if (m[0].startsWith('<svg')) { prof += 1; continue; }
    if (m[0] === '</svg>') { prof -= 1; continue; }
    if (prof !== 1) continue;
    const a = (n) => m[1].match(new RegExp(`${n}="([^"]*)"`))?.[1];
    const x = Number(a('x')), y = Number(a('y')), tam = Number(a('font-size') ?? 14), anc = a('text-anchor') ?? 'start';
    const t = m[2].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'), w = largura(t, tam);
    const x0 = anc === 'middle' ? x - w / 2 : anc === 'end' ? x - w : x, central = a('dominant-baseline') === 'central';
    caixas.push({ t, x0, x1: x0 + w, y0: central ? y - tam / 2 : y - tam * 0.8, y1: central ? y + tam / 2 : y + tam * 0.25 });
  }
  return { W, H, caixas };
}

// Etiquetas abertas e fechadas na ordem certa (SVG bem formado).
export function tagsEquilibradas(svg) {
  const pilha = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (!m[1]) pilha.push(m[2]);
    else if (pilha.pop() !== m[2]) return false;
  }
  return pilha.length === 0;
}
