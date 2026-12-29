// Aprova as figuras postas em questões existentes: troca, em conteudo-2027/questoes/<hab>.json, cada questão do rascunho pela versão
// com figura (mesmo ID). Uso (na raiz): node ferramentas/aprovar-figuras.mjs figuras-9N2.3 [--menos 9N2.3_q052,9N2.3_q080]
// Só depois de o professor ler a ficha materiais/lotes/figuras-<hab>.md e dizer "aprovado". Lote que começa com "trocas-" (figura-em-existente --trocar) põe a figura nova no lugar da que já existe. Depois roda publicar-conteudo e exportar-revisao-2027.
import { readFileSync, writeFileSync, existsSync, rmSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { PASTA, RAIZ } from './conteudo/leitor.mjs';
import { trocarNoBanco } from './figuras-existentes/aplicar.mjs';
import { PASTA_RASCUNHO, PASTA_FICHAS, dataLocal } from './lote/gravar.mjs';

const lote = process.argv[2];
const m = process.argv.indexOf('--menos');
const menos = m > 0 ? (process.argv[m + 1] ?? '').split(',').map((t) => t.trim()).filter(Boolean) : [];
if (!lote || lote.startsWith('--')) { console.log('Uso: node ferramentas/aprovar-figuras.mjs figuras-9N2.3 [--menos 9N2.3_q052,9N2.3_q080]'); process.exit(1); }
const arquivo = join(PASTA_RASCUNHO, `${lote}.json`);
if (!existsSync(arquivo)) { console.log(`Não existe o rascunho ${lote} (conteudo-2027/rascunho/${lote}.json).`); process.exit(1); }

const rascunho = JSON.parse(readFileSync(arquivo, 'utf8'));
const faltam = menos.filter((id) => !rascunho.some((q) => q.id === id));
if (faltam.length) { console.log(`FALHA nenhuma questão do lote tem o ID: ${faltam.join(', ')}. Nada foi aprovado.`); process.exit(1); }
const hab = rascunho[0].habilidade;
const destino = join(PASTA, 'questoes', `${hab}.json`);
const r = trocarNoBanco(JSON.parse(readFileSync(destino, 'utf8')), rascunho, menos, { trocar: lote.startsWith('trocas-') });
if (r.problemas.length) { r.problemas.forEach((p) => console.log(`FALHA ${p}`)); console.log('Nada foi aprovado.'); process.exit(1); }
if (!r.trocadas.length) { console.log('Nenhuma questão sobrou para aprovar.'); process.exit(1); }

writeFileSync(destino, JSON.stringify(r.banco, null, 2) + '\n');
rmSync(arquivo);
const ficha = join(PASTA_FICHAS, `${lote}.md`);
if (existsSync(ficha)) appendFileSync(ficha, `\n\n---\n**Aprovado em ${dataLocal()}:** ${r.trocadas.length} questões ${lote.startsWith('trocas-') ? 'trocaram de' : 'ganharam'} figura${menos.length ? `; ficaram como estavam: ${menos.join(', ')}` : ''}.\n`);
console.log(`OK     ${r.trocadas.length} questões com figura aprovadas${menos.length ? `; de fora: ${menos.join(', ')}` : ''}`);
// O catálogo FIGURAS.md conta as figuras que as questões usam: muda a cada aprovação.
for (const [script, ...args] of [['publicar-conteudo.mjs'], ['exportar-revisao-2027.mjs'], ['figuras/figura.mjs', 'catalogo']]) {
  const x = spawnSync(process.execPath, [join(RAIZ, 'ferramentas', script), ...args], { cwd: RAIZ, encoding: 'utf8' });
  console.log(`${x.status === 0 ? 'OK    ' : 'FALHA '} ${script}${x.status === 0 ? '' : `: ${(x.stdout + x.stderr).trim().split('\n').pop()}`}`);
}
console.log('Faltam (à mão): subir content_version em blocos.json e VERSAO em sw.js; rodar node ferramentas/verificar.mjs.');
