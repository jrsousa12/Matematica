// Exporta questões de uma habilidade para a planilha de importação do Kahoot (F12.7).
// Uso (na raiz):
//   node ferramentas/exportar-kahoot.mjs --habilidade 9N1.5 [--quantidade 20] [--tempo 30] [--saida arquivo.xlsx]
// Lê o conteúdo publicado no app (js/data/2027/). Pula e lista o que o Kahoot não aceita (numérica, figura, texto longo).
// A planilha sai em ferramentas/saida/ (fora do git). Confira no Kahoot ao importar; o formato do modelo deles pode mudar.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarConteudo } from './gerar-codigo-simulado.mjs';
import { converterQuestoes, matrizKahoot, montarXlsx } from './kahoot/kahoot.mjs';

const a = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith('--')) a[process.argv[i].slice(2)] = process.argv[i + 1];
if (!a.habilidade) { console.error('Uso: node ferramentas/exportar-kahoot.mjs --habilidade 9N1.5 [--quantidade 20] [--tempo 30] [--saida arquivo.xlsx]'); process.exit(1); }

const { questoes } = carregarConteudo();
const doTema = questoes.filter((q) => q.habilidade === a.habilidade && q.ativa !== false && q.uso !== 'diagnostica');
const { linhas, puladas } = converterQuestoes(doTema);
const escolhidas = linhas.slice(0, Number(a.quantidade) || 20);
if (!escolhidas.length) { console.error(`Nenhuma questão da habilidade ${a.habilidade} serve para o Kahoot.`); process.exit(1); }
const pasta = join(dirname(fileURLToPath(import.meta.url)), 'saida');
mkdirSync(pasta, { recursive: true });
const destino = a.saida || join(pasta, `kahoot-${a.habilidade}.xlsx`);
writeFileSync(destino, montarXlsx(matrizKahoot(escolhidas, Number(a.tempo) || 30)));
console.log(`${escolhidas.length} questões em ${destino} (${puladas.length} puladas de ${doTema.length}).`);
for (const p of puladas.slice(0, 8)) console.log(`  pulada ${p.id}: ${p.motivo}`);
