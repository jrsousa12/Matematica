// Monta a página de revisão dos rascunhos de figura (para publicar como artefato e o professor julgar no celular).
// Uso (na raiz): node ferramentas/pagina-figuras.mjs figuras-9N1.5-2 [figuras-9N2.1-2 ...] --saida materiais/lotes/revisao.html
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';
import { PASTA_RASCUNHO } from './lote/gravar.mjs';
import { paginaDasFiguras } from './figuras-existentes/pagina.mjs';

const args = process.argv.slice(2), s = args.indexOf('--saida'), saida = s >= 0 ? args[s + 1] : undefined;
const lotes = s >= 0 ? args.slice(0, s) : args;
if (!lotes.length || !saida) { console.log('Uso: node ferramentas/pagina-figuras.mjs figuras-9N1.5-2 [outro-lote] --saida materiais/lotes/revisao.html'); process.exit(1); }
const { questoes } = lerConteudo();
const grupos = lotes.map((lote) => {
  const arquivo = join(PASTA_RASCUNHO, `${lote}.json`);
  if (!existsSync(arquivo)) { console.log(`Não existe o rascunho ${lote}.`); process.exit(1); }
  const novas = JSON.parse(readFileSync(arquivo, 'utf8')), habilidade = novas[0].habilidade;
  const antes = questoes.filter((q) => q.habilidade === habilidade && q.ativa);
  return { habilidade, novas, antes, total: antes.length, comVisual: antes.filter((q) => q.figura || q.imagem).length };
});
const peca = (nome) => readFileSync(join(RAIZ, 'ferramentas', 'figuras-existentes', 'pagina', nome), 'utf8');
writeFileSync(resolve(RAIZ, saida), paginaDasFiguras({ titulo: `Figuras da ${grupos.map((g) => g.habilidade).join(' e da ')}`, grupos, estilo: peca('estilo.css'), toque: peca('toque.js') }));
console.log(`Página: ${saida} (${grupos.reduce((n, g) => n + g.novas.length, 0)} questões).`);
