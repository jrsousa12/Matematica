// Recebe a resposta do Gemini (ou outra IA): confere cada questão e grava o rascunho e a ficha para o professor revisar.
// Uso (na raiz): node ferramentas/receber-lote.mjs resposta.json --habilidade 9N1.11 [--lote nome]
// Grava: conteudo-2027/rascunho/<lote>.json (questões aceitas; o app e o painel NÃO leem esta pasta) e materiais/lotes/<lote>.md (ficha).
// Nada entra no app até o professor aprovar o lote (próxima parte: aprovar-lote.mjs).
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, PASTA, RAIZ } from './conteudo/leitor.mjs';
import { extrairLista, processarLote } from './ia/receber.mjs';
import { fichaDoLote } from './ia/ficha.mjs';
import { limparEnunciado } from './calculo/auto.mjs';

const arq = process.argv[2];
const arg = (nome) => { const i = process.argv.indexOf(`--${nome}`); return i > 0 ? process.argv[i + 1] : undefined; };
const habilidade = arg('habilidade');
if (!arq || arq.startsWith('--') || !habilidade) {
  console.log('Uso: node ferramentas/receber-lote.mjs resposta.json --habilidade 9N1.11 [--lote nome]');
  process.exit(1);
}
const c = lerConteudo();
if (!c.matriz.some((h) => h.codigo === habilidade)) { console.log(`Habilidade ${habilidade} não existe na matriz.`); process.exit(1); }
if (!existsSync(arq)) { console.log(`Arquivo não encontrado: ${arq}`); process.exit(1); }

const hoje = new Date();
const data = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
const lote = (arg('lote') ?? `${habilidade}-${data}`).replace(/[^\w.-]/g, '-');
const extraido = extrairLista(readFileSync(arq, 'utf8'));
if (extraido.erro) { console.log(`FALHA ${extraido.erro}. Peça ao Gemini para responder só com o JSON.`); process.exit(1); }

// Questões já existentes (banco + outros rascunhos) para não repetir ID nem enunciado.
const pastaRascunho = join(PASTA, 'rascunho');
const rascunhos = existsSync(pastaRascunho)
  ? readdirSync(pastaRascunho).filter((f) => f.endsWith('.json') && f !== `${lote}.json`).flatMap((f) => JSON.parse(readFileSync(join(pastaRascunho, f), 'utf8'))) : [];
const todas = [...c.questoes, ...rascunhos];
const r = processarLote(extraido.lista, {
  habilidade, lote, data,
  idsExistentes: todas.map((q) => q.id),
  enunciadosExistentes: todas.map((q) => `${q.enunciado}|${JSON.stringify(q.figura ?? null)}`),
  habilidades: new Set(c.matriz.map((h) => h.codigo)),
});

mkdirSync(pastaRascunho, { recursive: true });
mkdirSync(join(RAIZ, 'materiais', 'lotes'), { recursive: true });
writeFileSync(join(pastaRascunho, `${lote}.json`), JSON.stringify(r.aceitas, null, 2) + '\n');
writeFileSync(join(RAIZ, 'materiais', 'lotes', `${lote}.md`), fichaDoLote({ lote, habilidade, data, total: extraido.lista.length, avisosExtracao: extraido.avisos, limpar: limparEnunciado, ...r }));

console.log(`Lote ${lote}: ${r.aceitas.length} aceitas, ${r.recusadas.length} recusadas, de ${extraido.lista.length}.`);
extraido.avisos.forEach((a) => console.log(`AVISO ${a}`));
r.recusadas.forEach((x) => console.log(`RECUSADA #${x.pos}: ${x.problemas.join('; ')}`));
r.avisosLote.forEach((a) => console.log(`AVISO ${a}`));
console.log(`Rascunho: conteudo-2027/rascunho/${lote}.json  |  Ficha para revisar: materiais/lotes/${lote}.md`);
process.exit(r.recusadas.length ? 2 : 0);
