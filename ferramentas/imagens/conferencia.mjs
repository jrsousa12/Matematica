// O Claude anota a conferência de cada imagem de um lote (passo 6.1f). Depois de abrir a imagem e conferir cada número e letra contra o
// enunciado e o gabarito, se a imagem entrega a resposta e se está fora de proporção sem o aviso "(figura sem escala)":
//   node ferramentas/imagens/conferencia.mjs <lote>                      mostra o que já foi conferido e o que falta
//   node ferramentas/imagens/conferencia.mjs <lote> <id> ok              anota "conferida" (id pode ser só q051)
//   node ferramentas/imagens/conferencia.mjs <lote> <id> problema "o 8 da imagem devia ser 6"
// Grava conteudo-2027/rascunho/imagens/<lote>/conferencia.json e atualiza a ficha materiais/lotes/<lote>.md. O aprovar-lote só aprova com tudo "ok".
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { PASTA_RASCUNHO, PASTA_FICHAS } from '../lote/gravar.mjs';
import { lerEstadoImagens } from './aprovar-imagens.mjs';
import { acharIds } from '../lote/aprovar.mjs';
import { resumoImagens, atualizarFicha, textoConferencia } from './ficha-imagens.mjs';

const [lote, texto, estado, ...resto] = process.argv.slice(2);
const arquivo = lote && join(PASTA_RASCUNHO, `${lote}.json`);
const sai = (msg) => { console.log(msg); process.exit(1); };
if (!lote || !existsSync(arquivo)) sai('Uso: node ferramentas/imagens/conferencia.mjs <lote> [<id> ok|problema "motivo"]   (rascunho em conteudo-2027/rascunho/)');
const questoes = JSON.parse(readFileSync(arquivo, 'utf8'));
const pasta = join(PASTA_RASCUNHO, 'imagens', lote);
const { conferencia } = lerEstadoImagens(pasta);

if (texto) {
  const { achados } = acharIds([texto], questoes);
  const q = questoes.find((x) => x.id === achados[0]);
  if (!q) sai(`Nenhuma questão do lote tem o ID ${texto}.`);
  if (!q.imagem) sai(`${q.id} não tem imagem.`);
  const motivo = resto.join(' ').trim();
  if (estado !== 'ok' && estado !== 'problema') sai('Diga "ok" ou "problema" depois do ID.');
  if (estado === 'problema' && !motivo) sai('Para "problema", escreva o motivo entre aspas.');
  conferencia[q.id] = estado === 'ok' ? { estado } : { estado, motivo };
  writeFileSync(join(pasta, 'conferencia.json'), JSON.stringify(conferencia, null, 2) + '\n');
  const ficha = join(PASTA_FICHAS, `${lote}.md`);
  if (existsSync(ficha)) writeFileSync(ficha, atualizarFicha(readFileSync(ficha, 'utf8'), questoes, conferencia));
  console.log(`OK     ${q.id}: ${textoConferencia(conferencia[q.id])}`);
}
const r = resumoImagens(questoes, conferencia);
console.log(`Imagens do lote ${lote}: ${r.total}; ${r.conferidas} conferidas, ${r.problemas} com problema, ${r.faltam.length} sem conferência${r.faltam.length ? ` (${r.faltam.join(', ')})` : ''}`);
