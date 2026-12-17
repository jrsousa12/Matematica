// Confere o gabarito da avaliacao diagnostica (Pre = versao A, Pos = versao B) com contas exatas.
// Uso: node ferramentas/conferir-diagnostica.mjs   (imprime OK / AVISO / FALHA)
import { readFileSync } from 'node:fs';
import { avaliar, valorAlternativa } from './calculo/racional.mjs';
import { CONTAS, LETRA_LIDA } from './calculo/solucoes-diagnostica.mjs';

const t = readFileSync('materiais/avaliacao-diagnostica.md', 'utf8');
const [i1, i2, i3] = ['## PARTE 1', '## PARTE 2', '## PARTE 3'].map((s) => t.indexOf(s));
const limpa = (s) => s.replace(/R\\\$/g, 'R§').replace(/\$/g, '').replace(/R§/g, 'R$').replace(/\\text\{\s*\}/g, ' ').replace(/\\text\{([^}]*)\}/g, '$1')
  .replace(/\\circ/g, '°').replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\%/g, '%').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)')
  .replace(/\s+/g, ' ').trim();
const gab = { A: {}, B: {} };
for (const m of t.slice(i3).matchAll(/^\| \*\*(\d+)\*\* \|[^|]*\|[^|]*\| \*\*([A-D])\*\*[^|]*\| \*\*([A-D])\*\*/gm)) {
  gab.A[Number(m[1])] = m[2]; gab.B[Number(m[1])] = m[3];
}
let falhas = 0, avisos = 0, conta = 0, leitura = 0;
const falha = (m) => { falhas++; console.log(`FALHA ${m}`); };
for (const [v, sec] of [['A', t.slice(i1, i2)], ['B', t.slice(i2, i3)]]) {
  const qs = [...sec.matchAll(/\*\*(\d+)\.\*\* (.*?)\n((?:\* \([A-D]\).*\n?)+)/g)];
  if (qs.length !== 20) falha(`versão ${v}: ${qs.length} questões (esperado 20)`);
  const letras = { A: 0, B: 0, C: 0, D: 0 };
  for (const q of qs) {
    const n = Number(q[1]), id = `${v}${n}`, certa = gab[v][n];
    const alts = [...q[3].matchAll(/\* \(([A-D])\) (.*)/g)].map((a) => limpa(a[2]));
    if (!certa) { falha(`${id}: sem gabarito na tabela`); continue; }
    letras[certa]++;
    if (new Set(alts).size < 4) falha(`${id}: alternativas repetidas`);
    if (LETRA_LIDA[id]) { leitura++; if (LETRA_LIDA[id] !== certa) falha(`${id}: resolvi e achei ${LETRA_LIDA[id]}, mas o gabarito diz ${certa}`); continue; }
    const c = CONTAS[id]; if (!c) { falha(`${id}: sem conta escrita`); continue; }
    const s = typeof c === 'string' ? { expr: c } : c; conta++;
    const alvo = avaliar(s.expr);
    const vals = alts.map((a) => { try { return s.avaliarAlt ? avaliar(a) : valorAlternativa(a); } catch { return null; } });
    const achadas = vals.map((x, i) => (x && x.igual(alvo) ? i : -1)).filter((i) => i >= 0);
    if (!achadas.includes('ABCD'.indexOf(certa))) falha(`${id}: ${s.expr} = ${alvo}, ${achadas.length ? 'está na letra ' + 'ABCD'[achadas[0]] : 'não está nas alternativas'}, mas o gabarito diz ${certa}`);
    else if (achadas.length > 1 && !s.irredutivel) falha(`${id}: ${s.expr} = ${alvo} vale para mais de uma alternativa`);
  }
  if (Math.max(...Object.values(letras)) !== 5 || Math.min(...Object.values(letras)) !== 5) { avisos++; console.log(`AVISO versão ${v}: gabarito A ${letras.A}, B ${letras.B}, C ${letras.C}, D ${letras.D} (esperado 5 de cada)`); }
}
console.log(`${falhas ? 'FALHA' : 'OK   '} avaliação diagnóstica: ${conta} conferidas por conta, ${leitura} por leitura (de 40), ${falhas} falhas, ${avisos} avisos`);
process.exitCode = falhas ? 1 : 0; // sem process.exit: ele pode cortar o fim da saída quando outro programa a lê
