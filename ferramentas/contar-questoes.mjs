#!/usr/bin/env node
// Conta as questões ativas (sem as diagnósticas) por habilidade e por bimestre, com a meta de 50,
// a proporção fáceis/médias/difíceis e o apoio visual. Lê só conteudo-2027/questoes/ e o índice do app.
// Uso: node ferramentas/contar-questoes.mjs [--faltam] [--json] [--meta=50]
//   --faltam: só as habilidades abaixo da meta (o que pedir ao Gemini); --json: saída para outros motores.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const META = Number((args.find((a) => a.startsWith('--meta=')) || '--meta=50').slice(7));

function ler(arq) {
  try { return JSON.parse(readFileSync(arq, 'utf8')); } catch (e) {
    console.error(`ERRO: não consegui ler ${arq}: ${e.message}`);
    process.exit(1);
  }
}

const indice = ler(join(RAIZ, 'app-matematica-9ano/js/data/2027/indice.json'));
const linhas = indice.habilidades.map((h) => {
  const j = ler(join(RAIZ, 'conteudo-2027/questoes', `${h.codigo}.json`));
  const qs = (Array.isArray(j) ? j : j.questoes).filter((q) => q.ativa !== false && q.uso !== 'diagnostica');
  const c = (d) => qs.filter((q) => q.dificuldade === d).length;
  const visual = qs.filter((q) => q.figura || q.imagem || q.tabela || q.grafico).length;
  return { codigo: h.codigo, bimestre: h.bimestre, ordem: h.ordem, n: qs.length, faltam: Math.max(0, META - qs.length), f: c('facil'), m: c('media'), d: c('dificil'), visual };
});

if (args.includes('--json')) {
  console.log(JSON.stringify(linhas, null, 1));
  process.exit(0);
}

const mostrar = args.includes('--faltam') ? linhas.filter((l) => l.faltam > 0) : linhas;
for (const b of [1, 2, 3, 4]) {
  const todas = linhas.filter((l) => l.bimestre === b);
  const abaixo = todas.filter((l) => l.faltam > 0);
  console.log(`\nBimestre ${b}: ${todas.reduce((s, l) => s + l.n, 0)} questões em ${todas.length} habilidades; ${abaixo.length} abaixo de ${META} (faltam ${abaixo.reduce((s, l) => s + l.faltam, 0)})`);
  for (const l of mostrar.filter((x) => x.bimestre === b).sort((x, y) => x.ordem - y.ordem)) {
    console.log(`  ${l.codigo.padEnd(7)} ${String(l.n).padStart(3)}${l.faltam ? ` (faltam ${l.faltam})` : ''}  F/M/D ${l.f}/${l.m}/${l.d}  visual ${l.visual}`);
  }
}
const total = linhas.reduce((s, l) => s + l.n, 0);
const visuais = linhas.reduce((s, l) => s + l.visual, 0);
console.log(`\nTOTAL: ${total} questões em ${linhas.length} habilidades; ${linhas.filter((l) => l.faltam > 0).length} abaixo de ${META} (faltam ${linhas.reduce((s, l) => s + l.faltam, 0)}); apoio visual em ${visuais} (${Math.round((visuais / total) * 100)}%)`);
