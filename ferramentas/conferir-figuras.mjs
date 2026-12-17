// Motor de figuras: conferidor. Uso (na raiz): node ferramentas/conferir-figuras.mjs [--detalhe]
// Confere: (1) cada molde está completo e o exemplo desenha sem erro; (2) o SVG é bem formado, sem NaN;
// (3) nenhum texto sai da figura e (aviso) nenhum texto fica em cima de outro; (4) dados vazios são recusados;
// (5) toda figura usada nas lições e questões é válida; (6) o catálogo FIGURAS.md está em dia.
// Imprime OK / AVISO / FALHA. Sai com código 1 se houver FALHA. Não altera nada.
import { readFileSync, existsSync } from 'node:fs';
import { MOLDES, desenhar, validar } from '../app-matematica-9ano/js/figuras/figuras.js';
import { ARQ_CATALOGO, gerarCatalogo, figurasDoConteudo, medir, tagsEquilibradas } from './figuras/catalogo.mjs';

const detalhe = process.argv.includes('--detalhe');
let falhas = 0, avisos = 0;
const ok = (m) => console.log(`OK     ${m}`);
const aviso = (m) => { avisos += 1; console.log(`AVISO  ${m}`); };
const falha = (m) => { falhas += 1; console.log(`FALHA  ${m}`); };

// Problemas de desenho de uma figura já desenhada (texto para fora, sobreposição, SVG quebrado).
function problemasDesenho(svg) {
  const p = { falhas: [], avisos: [] };
  if (/NaN|undefined|Infinity/.test(svg)) p.falhas.push('o desenho tem NaN, undefined ou Infinity');
  if (!tagsEquilibradas(svg)) p.falhas.push('SVG mal formado (etiqueta aberta sem fechar)');
  const { W, H, caixas } = medir(svg), tol = 2;
  caixas.forEach((c) => {
    if (c.x0 < -tol || c.x1 > W + tol || c.y0 < -tol || c.y1 > H + tol) p.falhas.push(`o texto "${c.t}" sai da figura`);
  });
  for (let i = 0; i < caixas.length; i += 1) {
    for (let j = i + 1; j < caixas.length; j += 1) {
      const a = caixas[i], b = caixas[j], ix = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), iy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      const menor = Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0));
      if (ix > 0 && iy > 0 && ix * iy > 0.3 * menor) p.avisos.push(`os textos "${a.t}" e "${b.t}" ficam um em cima do outro`);
    }
  }
  return p;
}

const CAMPOS = ['resumo', 'habilidades', 'campos', 'exemplo', 'conferir', 'desenhar', 'descrever'];
const RE_HAB = /^(9[NAGME][12]\.\d+|todas)$/;
let moldesOk = 0;
for (const [nome, m] of Object.entries(MOLDES)) {
  const faltam = CAMPOS.filter((c) => m[c] === undefined);
  if (faltam.length) { falha(`molde ${nome}: falta ${faltam.join(', ')}`); continue; }
  if (!m.habilidades.every((h) => RE_HAB.test(h))) falha(`molde ${nome}: habilidade fora do formato da matriz (ex.: 9N1.7)`);
  for (const animado of [false, true]) {
    const r = desenhar({ molde: nome, dados: m.exemplo }, { animado });
    if (r.erros.length) { falha(`molde ${nome}: o exemplo não desenha (${r.erros.join('; ')})`); break; }
    if (!r.descricao || r.descricao.length > 400) falha(`molde ${nome}: descrição vazia ou longa demais`);
    const p = problemasDesenho(r.svg);
    p.falhas.forEach((t) => falha(`molde ${nome}${animado ? ' (animado)' : ''}: ${t}`));
    if (!animado) p.avisos.forEach((t) => aviso(`molde ${nome}: ${t}`));
  }
  if (!validar({ molde: nome, dados: {} }).length) falha(`molde ${nome}: aceita dados vazios (o conferir precisa recusar)`);
  moldesOk += 1;
  if (detalhe) console.log(`       ${nome}: ${desenhar({ molde: nome, dados: m.exemplo }).descricao}`);
}
if (!falhas) ok(`moldes: os ${moldesOk} exemplos desenham sem erro, sem texto para fora e recusam dados vazios`);

const usadas = figurasDoConteudo();
let ruins = 0;
usadas.forEach(({ onde, fig }) => {
  const r = desenhar(fig);
  const p = r.erros.length ? { falhas: r.erros, avisos: [] } : problemasDesenho(r.svg);
  p.falhas.forEach((t) => { ruins += 1; falha(`${onde} (${fig.molde}): ${t}`); });
  p.avisos.forEach((t) => aviso(`${onde} (${fig.molde}): ${t}`));
});
if (!ruins) ok(`conteúdo: ${usadas.length} figura(s) nas lições e questões, todas válidas`);

if (!existsSync(ARQ_CATALOGO) || readFileSync(ARQ_CATALOGO, 'utf8') !== gerarCatalogo()) {
  falha('catálogo FIGURAS.md desatualizado (algum molde ou desenho mudou): rode "node ferramentas/figuras/figura.mjs catalogo"');
} else ok('catálogo FIGURAS.md em dia');

console.log(falhas ? `\n${falhas} falha(s), ${avisos} aviso(s).` : `\nTudo certo (${avisos} aviso(s)).`);
process.exitCode = falhas ? 1 : 0; // sem process.exit: ele pode cortar o fim da saída quando outro programa a lê
