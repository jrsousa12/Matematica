// Confere de novo um rascunho (depois de alguém mexer no arquivo à mão). Não grava nada.
// Uso (na raiz): node ferramentas/conferir-lote.mjs <lote>   (imprime OK / AVISO / FALHA)
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo } from './conteudo/leitor.mjs';
import { chaveQuestao } from './conteudo/regras-imagem.mjs';
import { conferirQuestao } from './conteudo/regras-questao.mjs';
import { conferirConjunto } from './conteudo/regras-conjunto.mjs';
import { conferirConta } from './ia/receber.mjs';
import { lerEstadoImagens } from './imagens/aprovar-imagens.mjs';
import { resumoImagens } from './imagens/ficha-imagens.mjs';
import { PASTA_RASCUNHO, lerRascunhos } from './lote/gravar.mjs';

const lote = process.argv[2];
const arq = lote && join(PASTA_RASCUNHO, `${lote}.json`);
if (!lote || !existsSync(arq)) { console.log('Uso: node ferramentas/conferir-lote.mjs <lote>   (rascunho em conteudo-2027/rascunho/)'); process.exit(1); }
const c = lerConteudo();
const qs = JSON.parse(readFileSync(arq, 'utf8'));
const outros = [...c.questoes, ...lerRascunhos(lote)];
const habilidades = new Set(c.matriz.map((h) => h.codigo));
let falhas = 0;
const vistos = new Map(outros.map((q) => [chaveQuestao(q), q.id]));
const ids = new Set(outros.map((q) => q.id));
for (const q of qs) {
  const p = conferirQuestao(q, { habilidades });
  const conta = conferirConta(q, q.conta);
  if (conta?.problema) p.push(conta.problema);
  if (conta?.aviso) console.log(`AVISO ${q.id}: ${conta.aviso}`);
  if (ids.has(q.id)) p.push('ID já usado no banco ou em outro rascunho');
  const k = chaveQuestao(q);
  if (vistos.has(k)) p.push(`enunciado igual ao de ${vistos.get(k)}`);
  ids.add(q.id); vistos.set(k, q.id);
  p.forEach((m) => { falhas += 1; console.log(`FALHA ${q.id}: ${m}`); });
}
const conferencia = lerEstadoImagens(join(PASTA_RASCUNHO, 'imagens', lote)).conferencia;
const im = resumoImagens(qs, conferencia);
im.faltam.forEach((id) => console.log(`AVISO ${id}: imagem sem a conferência do Claude (node ferramentas/imagens/conferencia.mjs ${lote} ${id} ok)`));
for (const q of qs.filter((x) => x.imagem)) {
  const c = conferencia[q.id];
  if (c?.estado === 'problema') { falhas += 1; console.log(`FALHA ${q.id}: imagem com problema na conferência (${c.motivo})`); }
}
conferirConjunto(qs).forEach((a) => console.log(`AVISO ${a}`));
console.log(falhas ? `\n${falhas} falha(s).` : `OK     ${qs.length} questões do lote ${lote} em ordem`);
process.exitCode = falhas ? 1 : 0; // sem process.exit: ele pode cortar o fim da saída quando outro programa a lê
