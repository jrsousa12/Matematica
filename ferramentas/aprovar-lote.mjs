// Aprova um lote de rascunho: as questões entram em conteudo-2027/questoes/<habilidade>.json, com IDs definitivos.
// Uso (na raiz): node ferramentas/aprovar-lote.mjs <lote> [--menos 9N1.11_q055,q060]   (--menos = questões que o professor NÃO aprovou)
// Só rode depois de o professor ler a ficha materiais/lotes/<lote>.md e dizer "aprovado". Depois de gravar, atualiza a cópia
// do app e do painel (publicar-conteudo) e a ficha por habilidade; subir content_version/VERSAO continua sendo passo à parte.
import { readFileSync, writeFileSync, existsSync, rmSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { lerConteudo, PASTA, RAIZ } from './conteudo/leitor.mjs';
import { chaveQuestao } from './conteudo/regras-imagem.mjs';
import { acharIds, prepararAprovacao } from './lote/aprovar.mjs';
import { PASTA_RASCUNHO, PASTA_FICHAS, dataLocal } from './lote/gravar.mjs';
import { lerEstadoImagens, moverImagens } from './imagens/aprovar-imagens.mjs';

const lote = process.argv[2];
const i = process.argv.indexOf('--menos');
const menosTexto = i > 0 ? (process.argv[i + 1] ?? '').split(',').map((t) => t.trim()).filter(Boolean) : [];
if (!lote || lote.startsWith('--')) { console.log('Uso: node ferramentas/aprovar-lote.mjs <lote> [--menos 9N1.11_q055,q060]'); process.exit(1); }
const arquivo = join(PASTA_RASCUNHO, `${lote}.json`);
if (!existsSync(arquivo)) { console.log(`Não existe o rascunho ${lote} (conteudo-2027/rascunho/${lote}.json).`); process.exit(1); }

const rascunho = JSON.parse(readFileSync(arquivo, 'utf8'));
const { achados, faltam } = acharIds(menosTexto, rascunho);
if (faltam.length) { console.log(`FALHA nenhuma questão do lote tem o ID: ${faltam.join(', ')}. Nada foi aprovado.`); process.exit(1); }
const c = lerConteudo();
const pastaImagens = join(PASTA_RASCUNHO, 'imagens', lote);
const r = prepararAprovacao({
  rascunho, menos: achados, imagens: lerEstadoImagens(pastaImagens), habilidades: new Set(c.matriz.map((h) => h.codigo)),
  idsBanco: c.questoes.map((q) => q.id),
  enunciadosBanco: c.questoes.map(chaveQuestao),
});
if (r.problemas.length) { r.problemas.forEach((p) => console.log(`FALHA ${p}`)); console.log('Nada foi aprovado.'); process.exit(1); }
if (!r.entram.length) { console.log('Nenhuma questão sobrou para aprovar.'); process.exit(1); }

for (const hab of [...new Set(r.entram.map((q) => q.habilidade))]) {
  const destino = join(PASTA, 'questoes', `${hab}.json`);
  const atuais = existsSync(destino) ? JSON.parse(readFileSync(destino, 'utf8')) : [];
  writeFileSync(destino, JSON.stringify([...atuais, ...r.entram.filter((q) => q.habilidade === hab)], null, 2) + '\n');
}
moverImagens(pastaImagens, r.entram, r.mapa, join(PASTA, 'imagens'));
rmSync(arquivo);
const ficha = join(PASTA_FICHAS, `${lote}.md`);
const resumo = r.mapa.map((m) => `${m.de} → ${m.para}`).join('; ');
if (existsSync(ficha)) appendFileSync(ficha, `\n\n---\n**Aprovado em ${dataLocal()}:** ${r.entram.length} questões entraram no banco${achados.length ? `; ficaram de fora: ${achados.join(', ')}` : ''}.\nIDs definitivos: ${resumo}\n`);
console.log(`OK     ${r.entram.length} questões aprovadas (${resumo})${achados.length ? `; de fora: ${achados.join(', ')}` : ''}`);

for (const script of ['publicar-conteudo.mjs', 'exportar-revisao-2027.mjs']) {
  const x = spawnSync(process.execPath, [join(RAIZ, 'ferramentas', script)], { cwd: RAIZ, encoding: 'utf8' });
  console.log(`${x.status === 0 ? 'OK    ' : 'FALHA '} ${script}${x.status === 0 ? '' : `: ${(x.stdout + x.stderr).trim().split('\n').pop()}`}`);
}
console.log('Faltam (à mão): subir content_version em blocos.json e VERSAO em sw.js para os celulares atualizarem; rodar node ferramentas/verificar.mjs.');
