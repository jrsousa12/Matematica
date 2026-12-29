// Põe figura em questões que JÁ estão no banco (o ID, o gabarito e as explicações não mudam; só o enunciado e a figura).
// Uso (na raiz): node ferramentas/figura-em-existente.mjs --habilidade 9N2.3 [--lote figuras-9N2.3-2] [--trocar]
// --trocar: a questão já tem figura (que mostra a resposta) e ganha outra; as regras vêm de regras/trocas-<hab>.mjs e o lote é trocas-<hab>.
// (--lote: nome do rascunho e da ficha, para uma segunda rodada não apagar a ficha já aprovada; padrão figuras-<hab>)
// Grava: conteudo-2027/rascunho/figuras-<hab>.json (o app e o painel NÃO leem), a ficha materiais/lotes/figuras-<hab>.md e as figuras
// em materiais/lotes/figuras-<hab>/<id>.svg. Depois do "aprovado" do professor: node ferramentas/aprovar-figuras.mjs figuras-<hab> [--menos q052,q080].
// As regras de cada habilidade ficam em ferramentas/figuras-existentes/regras/<hab>.mjs (um arquivo por habilidade).
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';
import { aplicarAjustes } from './figuras-existentes/aplicar.mjs';
import { fichaDasFiguras } from './figuras-existentes/ficha.mjs';
import { PASTA_RASCUNHO, PASTA_FICHAS, dataLocal } from './lote/gravar.mjs';

const i = process.argv.indexOf('--habilidade');
const hab = i > 0 ? process.argv[i + 1] : undefined;
if (!hab) { console.log('Uso: node ferramentas/figura-em-existente.mjs --habilidade 9N2.3'); process.exit(1); }
const trocar = process.argv.includes('--trocar');
const regras = join(RAIZ, 'ferramentas', 'figuras-existentes', 'regras', `${trocar ? 'trocas-' : ''}${hab}.mjs`);
if (!existsSync(regras)) { console.log(`Ainda não há regras para ${hab} (ferramentas/figuras-existentes/regras/${trocar ? 'trocas-' : ''}${hab}.mjs).`); process.exit(1); }

const c = lerConteudo();
const daHab = c.questoes.filter((q) => q.habilidade === hab);
const { ajustes, sem } = (await import(regras)).gerarAjustes(daHab);
const { novas, problemas } = aplicarAjustes(daHab, ajustes, new Set(c.matriz.map((h) => h.codigo)), { trocar });
if (problemas.length) { problemas.forEach((p) => console.log(`FALHA ${p}`)); console.log('Nada foi gravado.'); process.exit(1); }

const l = process.argv.indexOf('--lote');
const lote = l > 0 ? process.argv[l + 1] : `${trocar ? 'trocas' : 'figuras'}-${hab}`;
const pastaSvg = join(PASTA_FICHAS, lote);
mkdirSync(pastaSvg, { recursive: true });
mkdirSync(PASTA_RASCUNHO, { recursive: true });
for (const q of novas) {
  const x = spawnSync(process.execPath, [join(RAIZ, 'ferramentas', 'figuras', 'exportar-svg.mjs'), q.figura.molde, JSON.stringify(q.figura.dados), join(pastaSvg, `${q.id}.svg`)], { encoding: 'utf8' });
  if (x.status !== 0) { console.log(`FALHA ao desenhar ${q.id}: ${(x.stderr || x.stdout).trim()}`); process.exit(1); }
}
writeFileSync(join(PASTA_RASCUNHO, `${lote}.json`), JSON.stringify(novas, null, 2) + '\n');
writeFileSync(join(PASTA_FICHAS, `${lote}.md`), fichaDasFiguras({ lote, habilidade: hab, data: dataLocal(), novas, antes: daHab, total: daHab.filter((q) => q.ativa).length, sem, trocar }));
console.log(`Figuras de ${hab}: ${novas.length} questões ajustadas, ${sem.length} sem regra (de ${daHab.filter((q) => q.ativa).length} ativas).`);
console.log(`Rascunho: conteudo-2027/rascunho/${lote}.json  |  Ficha: materiais/lotes/${lote}.md`);
