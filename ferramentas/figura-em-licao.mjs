// Põe figura (de molde) em telas de lições que JÁ existem; texto, ficha e exercícios não mudam.
// Uso (na raiz): node ferramentas/figura-em-licao.mjs conteudo-2027/rascunho/figuras-licoes-1bim.json
//   confere os dados e grava a ficha materiais/lotes/<nome>.md (o app não lê o rascunho).
// Depois do "aprovado" do professor: acrescentar --aprovar [--menos 9N2.1_l01:3,b03:1]
//   grava em conteudo-2027/licoes/. Falta à mão: publicar-conteudo, content_version e VERSAO.
// Rascunho: [{ "licao": "b03", "tela": 1, "figura": { "molde", "dados", "descricao" } }] (tela 1 = a primeira).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { RAIZ } from './conteudo/leitor.mjs';
import { aplicarFiguras, indiceDasLicoes } from './conteudo/figuras-licao.mjs';
import { textoSimples } from './conteudo/regras-texto.mjs';

const args = process.argv.slice(2);
const arquivo = args.find((a) => a.endsWith('.json'));
if (!arquivo) { console.log('Uso: node ferramentas/figura-em-licao.mjs <rascunho.json> [--aprovar] [--menos b03:1]'); process.exit(1); }
const fora = new Set(args.includes('--menos') ? args[args.indexOf('--menos') + 1].split(',') : []);
const lista = JSON.parse(readFileSync(arquivo, 'utf8')).filter((f) => !fora.has(`${f.licao}:${f.tela}`));
const licoes = indiceDasLicoes(join(RAIZ, 'conteudo-2027', 'licoes'));
const { problemas, arquivos } = aplicarFiguras(lista, licoes);
problemas.forEach((p) => console.log(`FALHA ${p}`));

if (!problemas.length && args.includes('--aprovar')) {
  for (const [caminho, conteudo] of arquivos) writeFileSync(caminho, `${JSON.stringify(conteudo, null, 2)}\n`);
  console.log(`OK    ${lista.length} figuras gravadas em ${arquivos.size} arquivos. Falta: publicar-conteudo, content_version e VERSAO.`);
} else {
  const nome = basename(arquivo, '.json');
  const md = [`# Figuras nas lições: ${nome}`, '', `Arquivo: \`${arquivo}\`. ${lista.length} figuras para revisar.`, ''];
  for (const f of lista) {
    const l = licoes.get(f.licao)?.licao;
    md.push(`## ${f.licao}:${f.tela} · ${l?.titulo ?? '?'}`, '', textoSimples(l?.telas[f.tela - 1]?.texto ?? '').replace(/\[\[|\]\]/g, ''), '',
      `*Figura (${f.figura?.molde}):* ${f.figura?.descricao ?? ''}`, '');
  }
  writeFileSync(join(RAIZ, 'materiais', 'lotes', `${nome}.md`), md.join('\n'));
  console.log(`${problemas.length ? 'FALHA' : 'OK   '} ${lista.length} figuras; ficha em materiais/lotes/${nome}.md`);
}
process.exitCode = problemas.length ? 1 : 0;
