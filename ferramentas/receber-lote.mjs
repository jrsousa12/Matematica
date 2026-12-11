// Recebe a resposta do Gemini (ou outra IA): confere cada questão e grava o rascunho e a ficha para o professor revisar.
// Uso (na raiz): node ferramentas/receber-lote.mjs resposta.json --habilidade 9N1.11 [--lote nome]
// Grava: conteudo-2027/rascunho/<lote>.json (questões aceitas; o app e o painel NÃO leem esta pasta) e materiais/lotes/<lote>.md (ficha).
// Nada entra no app até o professor aprovar o lote (aprovar-lote.mjs).
import { readFileSync, existsSync } from 'node:fs';
import { lerConteudo } from './conteudo/leitor.mjs';
import { extrairLista } from './ia/receber.mjs';
import { registrarLote, dataLocal } from './lote/gravar.mjs';

const arq = process.argv[2];
const arg = (nome) => { const i = process.argv.indexOf(`--${nome}`); return i > 0 ? process.argv[i + 1] : undefined; };
const habilidade = arg('habilidade');
if (!arq || arq.startsWith('--') || !habilidade) {
  console.log('Uso: node ferramentas/receber-lote.mjs resposta.json --habilidade 9N1.11 [--lote nome]');
  process.exit(1);
}
if (!lerConteudo().matriz.some((h) => h.codigo === habilidade)) { console.log(`Habilidade ${habilidade} não existe na matriz.`); process.exit(1); }
if (!existsSync(arq)) { console.log(`Arquivo não encontrado: ${arq}`); process.exit(1); }
const extraido = extrairLista(readFileSync(arq, 'utf8'));
if (extraido.erro) { console.log(`FALHA ${extraido.erro}. Peça ao Gemini para responder só com o JSON.`); process.exit(1); }
const lote = (arg('lote') ?? `${habilidade}-${dataLocal()}`).replace(/[^\w.-]/g, '-');
const r = registrarLote({ itens: extraido.lista, habilidade, lote, avisosExtracao: extraido.avisos });
process.exit(r.recusadas.length ? 2 : 0);
