// Gera os PDFs da aba Documentos do painel (painel-professor-9ano/documentos/):
// termo LGPD e avaliacao diagnostica (Versao A Pre, Versao B Pos e gabarito do professor).
// Uso: node ferramentas/gerar-documentos.mjs   (rode de novo se o texto mudar)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { linha, questoesDaVersao, tabelaGabarito } from './documentos/texto.mjs';

const { chromium } = createRequire(import.meta.url.replace('ferramentas/gerar-documentos.mjs', 'app-matematica-9ano/tests/e2e-aluno.mjs'))('playwright');
const SAIDA = 'painel-professor-9ano/documentos/';
mkdirSync(SAIDA, { recursive: true });
const md = readFileSync('materiais/avaliacao-diagnostica.md', 'utf8');
const [i1, i2, i3] = ['## PARTE 1', '## PARTE 2', '## PARTE 3'].map((s) => md.indexOf(s));

const CSS = `@page { size: A4; margin: 16mm 16mm 18mm; }
body { font-family: "DejaVu Sans", Arial, sans-serif; font-size: 10pt; line-height: 1.38; color: #111; }
h1 { font-size: 14pt; text-align: center; margin: 0 0 3mm; } h2 { font-size: 11pt; margin: 4.5mm 0 1.5mm; border-bottom: 1px solid #555; padding-bottom: 1mm; break-after: avoid; }
.cab { margin: 0 0 4mm; } .cab p { margin: 0 0 2mm; } .campo { display: inline-block; border-bottom: 1px solid #111; }
.inst { border: 1px solid #555; padding: 2mm 3mm; margin: 3mm 0 4mm; font-size: 10pt; }
.q { break-inside: avoid; margin: 0 0 3mm; } .q p { margin: 0 0 1.2mm; } .alt { margin: 0 0 0.8mm 6mm; }
.frac { display: inline-block; vertical-align: middle; text-align: center; font-size: 0.85em; line-height: 1.1; margin: 0 1px; }
.frac > span { display: block; padding: 0 2px; } .frac > span:first-child { border-bottom: 1px solid #111; }
table { border-collapse: collapse; width: 100%; font-size: 10pt; } th, td { border: 1px solid #555; padding: 1.2mm 2mm; text-align: center; } th { background: #e8ecf5; }
.prof { font-size: 9.5pt; color: #333; margin-top: 4mm; } .obs { text-align: center; font-size: 9.5pt; margin-bottom: 3mm; }`;

const cabecalho = (titulo, sub) => `<h1>${titulo}</h1><p class="obs">${sub}</p>
<div class="cab"><p>Escola: <span class="campo" style="width:130mm">&nbsp;</span></p>
<p>Nome: <span class="campo" style="width:90mm">&nbsp;</span> Turma: <span class="campo" style="width:20mm">&nbsp;</span> Data: ___/___/2027</p></div>
<div class="inst"><strong>Instruções:</strong> leia cada questão com atenção e marque apenas <strong>uma</strong> alternativa. Não use calculadora.</div>`;

function prova(secao, titulo, sub) {
  const corpo = questoesDaVersao(secao).map((b) => `<h2>${linha(b.titulo)}</h2>` + b.qs.map((q) =>
    `<div class="q"><p><strong>${q.n}.</strong> ${linha(q.enunciado)}</p>${q.alternativas.map(([l, t]) => `<div class="alt">(${l}) ${linha(t)}</div>`).join('')}</div>`).join('')).join('');
  return `<style>${CSS}</style>${cabecalho(titulo, sub)}${corpo}`;
}

function gabarito() {
  const linhas = tabelaGabarito(md.slice(i3)).map((r) => `<tr><td>${r.n}</td><td>${linha(r.bloco)}</td><td>${r.descritor}</td><td>${linha(r.a)}</td><td>${linha(r.b)}</td></tr>`).join('');
  const consolidar = md.slice(md.indexOf('### Como Consolidar')).split('\n').filter(Boolean).slice(1).map((l) => `<p class="prof">${linha(l.replace(/^\s*\* /, '• '))}</p>`).join('');
  return `<style>${CSS}</style><h1>Avaliação diagnóstica — gabarito</h1><p class="obs"><strong>USO DO PROFESSOR. Não entregue aos alunos.</strong></p>
<table><thead><tr><th>Questão</th><th>Bloco</th><th>SAEB</th><th>Versão A (Pré)</th><th>Versão B (Pós)</th></tr></thead><tbody>${linhas}</tbody></table>
<h2>Como consolidar ao final do piloto (Semana 11)</h2>${consolidar}`;
}

const documentos = [
  ['termo-lgpd.pdf', readFileSync('ferramentas/documentos/termo.html', 'utf8')],
  ['avaliacao-diagnostica-versao-a-pre.pdf', prova(md.slice(i1, i2), 'Avaliação Diagnóstica — Versão A', 'Matemática, 9º ano · Pré-piloto · Semana -1 · 20 questões')],
  ['avaliacao-diagnostica-versao-b-pos.pdf', prova(md.slice(i2, i3), 'Avaliação Diagnóstica — Versão B', 'Matemática, 9º ano · Pós-piloto · Semana 11 · 20 questões')],
  ['avaliacao-diagnostica-gabarito.pdf', gabarito()]
];
const tmp = mkdtempSync(join(tmpdir(), 'docs-'));
const browser = await chromium.launch(); const page = await browser.newPage();
for (const [arq, html] of documentos) {
  const f = join(tmp, arq.replace('.pdf', '.html'));
  writeFileSync(f, `<!doctype html><html lang="pt-BR"><meta charset="utf-8">${html}`);
  await page.goto('file://' + f);
  await page.pdf({ path: SAIDA + arq, format: 'A4', printBackground: true, preferCSSPageSize: true });
  console.log(`OK ${SAIDA}${arq}`);
}
await browser.close();
