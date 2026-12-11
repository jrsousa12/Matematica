// Converte questões escritas pelo professor (texto simples) para o formato do app e grava o RASCUNHO e a ficha de revisão.
// Uso (na raiz): node ferramentas/converter-professor.mjs arquivo.md [--lote nome]
// O formato do arquivo está em materiais/modelo-questao-professor.md. Questões com erro de digitação não entram: a mensagem diz a linha.
import { readFileSync, existsSync } from 'node:fs';
import { basename } from 'node:path';
import { lerConteudo } from './conteudo/leitor.mjs';
import { converterTexto } from './professor/converter.mjs';
import { registrarLote } from './lote/gravar.mjs';

const arq = process.argv[2];
const i = process.argv.indexOf('--lote');
if (!arq || arq.startsWith('--')) { console.log('Uso: node ferramentas/converter-professor.mjs arquivo.md [--lote nome]'); process.exit(1); }
if (!existsSync(arq)) { console.log(`Arquivo não encontrado: ${arq}`); process.exit(1); }
const { itens, erros } = converterTexto(readFileSync(arq, 'utf8'));
erros.forEach((e) => console.log(`FALHA ${e}`));
if (!itens.length) { console.log('Nenhuma questão pôde ser convertida.'); process.exit(1); }

const codigos = new Set(lerConteudo().matriz.map((h) => h.codigo));
const nome = (i > 0 ? process.argv[i + 1] : basename(arq).replace(/\.[^.]+$/, '')).replace(/[^\w.-]/g, '-');
const grupos = Map.groupBy(itens, (q) => q.habilidade);
let codigoSaida = erros.length ? 2 : 0;
for (const [habilidade, lista] of grupos) {
  if (!codigos.has(habilidade)) { console.log(`FALHA habilidade ${habilidade} não existe na matriz (linhas ${lista.map((q) => q._linha).join(', ')})`); codigoSaida = 2; continue; }
  const r = registrarLote({ itens: lista.map(({ _linha, ...q }) => q), habilidade, lote: grupos.size > 1 ? `${nome}-${habilidade}` : nome, origem: 'Escrito pelo professor' });
  if (r.recusadas.length) codigoSaida = 2;
}
process.exit(codigoSaida);
