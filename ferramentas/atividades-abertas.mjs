// Atividades abertas (F10.4): confere o rascunho, grava a ficha para o professor e, depois do "aprovado", põe no conteúdo.
// Uso (na raiz): node ferramentas/atividades-abertas.mjs conteudo-2027/rascunho/abertas-piloto.json
//   confere e grava materiais/lotes/<nome>.md (o app não lê o rascunho).
// Depois do "aprovado" do professor: acrescentar --aprovar [--menos 9N2.3_a01,9N1.5_a01]
//   grava em conteudo-2027/abertas.json. Falta à mão: publicar-conteudo, content_version e VERSAO (app e painel).
// Formato e limites: conteudo/regras-abertas.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { lerConteudo, PASTA, RAIZ } from './conteudo/leitor.mjs';
import { ARQUIVO_ABERTAS, lerAbertas, problemasDasAbertas } from './conteudo/regras-abertas.mjs';

const args = process.argv.slice(2);
const arquivo = args.find((a) => a.endsWith('.json'));
if (!arquivo) { console.log('Uso: node ferramentas/atividades-abertas.mjs <rascunho.json> [--aprovar] [--menos ids]'); process.exit(1); }
const nome = basename(arquivo, '.json');
const fora = new Set(args.includes('--menos') ? args[args.indexOf('--menos') + 1].split(',') : []);
const lista = JSON.parse(readFileSync(arquivo, 'utf8')).filter((a) => !fora.has(a.id));
const { indice } = lerConteudo();
const habilidades = new Map(indice.habilidades.map((h) => [h.codigo, h]));

const problemas = problemasDasAbertas(lista, habilidades);
// Com outro nome, os comandos de lote leriam o rascunho como questões novas.
if (!nome.startsWith('abertas-')) problemas.push('o nome do rascunho precisa começar com "abertas-"');
problemas.forEach((p) => console.log(`FALHA ${p}`));

if (!problemas.length && args.includes('--aprovar')) {
  const todas = new Map([...lerAbertas(PASTA), ...lista].map((a) => [a.id, a]));
  const ordem = (a) => habilidades.get(a.habilidade).bimestre * 100 + habilidades.get(a.habilidade).ordem;
  const final = [...todas.values()].sort((a, b) => ordem(a) - ordem(b) || a.id.localeCompare(b.id));
  writeFileSync(join(PASTA, ARQUIVO_ABERTAS), `${JSON.stringify(final, null, 2)}\n`);
  console.log(`OK    ${lista.length} atividades aprovadas; ${final.length} no conteúdo. Falta: publicar-conteudo, content_version e VERSAO.`);
} else {
  const md = [`# Atividades abertas: ${nome}`, '', `Arquivo: \`${arquivo}\`. ${lista.length} atividades para revisar. **Nada disto está no app: só entra depois que você aprovar.**`,
    'O aluno vê o título e a pergunta, e escreve a resposta. A resposta esperada e o que observar aparecem só para você, no painel, junto com um comentário pronto para usar com um toque.', '',
    '**Mensagem para o Gemini (copiar):**', '',
    `> Sou professor de Matemática do 9º ano. Leia no projeto, no ramo teste, o arquivo \`materiais/lotes/${nome}.md\`. São perguntas para o aluno responder escrevendo. Em cada uma, confira se a pergunta é clara para o 9º ano, se pede uma explicação (e não só um número), se a resposta esperada está certa e se os itens de "o que observar" ajudam a corrigir. Não reescreva o que está bom. Devolva só uma tabela com: atividade, parte, texto atual, texto proposto e motivo.`, '',
    'Depois, responda ao Claude, por exemplo: "aprovado", "aprovado menos 9N2.3_a01" ou a lista de correções.', ''];
  for (const a of lista) {
    md.push(`## ${a.id} · ${a.titulo}`, '', `**Habilidade:** ${habilidades.get(a.habilidade)?.titulo ?? '?'}`, '', `**Pergunta:** ${a.enunciado}`, '',
      `**Resposta esperada:** ${a.esperada}`, '', '**O que observar:**', '', ...(a.criterios ?? []).map((c) => `- ${c}`), '', ...(a.pronto ? [`**Comentário pronto:** ${a.pronto}`, ''] : []));
  }
  writeFileSync(join(RAIZ, 'materiais', 'lotes', `${nome}.md`), md.join('\n'));
  console.log(`${problemas.length ? 'FALHA' : 'OK   '} ${lista.length} atividades; ficha em materiais/lotes/${nome}.md`);
}
process.exitCode = problemas.length ? 1 : 0;
