// Põe a resolução passo a passo (F10.2) em questões que JÁ existem; nada mais muda na questão.
// Uso (na raiz): node ferramentas/passos-em-existente.mjs conteudo-2027/rascunho/passos-piloto.json
//   confere os passos e grava a ficha materiais/lotes/<nome>.md (o app não lê o rascunho).
// Depois do "aprovado" do professor: acrescentar --aprovar [--menos 9N1.5_q051,9A1.1_q001]
//   grava em conteudo-2027/questoes/. Falta à mão: publicar-conteudo, exportar-revisao-2027, content_version e VERSAO.
// Rascunho: { "9N1.5_q051": [{ "texto", "conta"?, "figura"? }, ...], ... }. Regras: conteudo/regras-resolucao.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { lerConteudo, RAIZ, PASTA } from './conteudo/leitor.mjs';
import { limparEnunciado } from './calculo/auto.mjs';
import { problemasDaResolucao, linhasDaResolucao } from './conteudo/regras-resolucao.mjs';

const args = process.argv.slice(2);
const arquivo = args.find((a) => a.endsWith('.json'));
if (!arquivo) { console.log('Uso: node ferramentas/passos-em-existente.mjs <rascunho.json> [--aprovar] [--menos ids]'); process.exit(1); }
const fora = new Set(args.includes('--menos') ? args[args.indexOf('--menos') + 1].split(',') : []);
const lista = Object.entries(JSON.parse(readFileSync(arquivo, 'utf8'))).filter(([id]) => !fora.has(id));
const questoes = new Map(lerConteudo().questoes.map((q) => [q.id, q]));

const problemas = lista.flatMap(([id, resolucao]) => {
  const q = questoes.get(id);
  return q ? problemasDaResolucao({ ...q, resolucao }).map((p) => `${id}: ${p}`) : [`${id}: a questão não existe`];
});
// Com outro nome, os comandos de lote leriam o rascunho como questões novas.
if (!basename(arquivo).startsWith('passos-')) problemas.push('o nome do rascunho precisa começar com "passos-"');
problemas.forEach((p) => console.log(`FALHA ${p}`));

if (!problemas.length && args.includes('--aprovar')) {
  const novos = new Map(lista);
  const arquivos = new Set(lista.map(([id]) => questoes.get(id).arquivo));
  for (const nome of arquivos) {
    const caminho = join(PASTA, nome);
    const qs = JSON.parse(readFileSync(caminho, 'utf8')).map((q) => (novos.has(q.id) ? { ...q, resolucao: novos.get(q.id) } : q));
    writeFileSync(caminho, `${JSON.stringify(qs, null, 2)}\n`);
  }
  console.log(`OK    ${lista.length} questões com passo a passo, em ${arquivos.size} arquivos. Falta: publicar-conteudo, exportar-revisao-2027, content_version e VERSAO.`);
} else {
  const nome = basename(arquivo, '.json');
  const md = [`# Resolução passo a passo: ${nome}`, '', `Arquivo: \`${arquivo}\`. ${lista.length} questões para revisar. **Nada disto está no app: só entra depois que você aprovar.**`,
    'A questão não muda; só ganha os passos que o aluno abre na correção. Confira se a conta está certa, se a explicação serve para o 9º ano e se falta ou sobra passo.',
    '', '**Mensagem para o Gemini (copiar):**', '',
    `> Sou professor de Matemática do 9º ano. Leia no projeto, no ramo teste, o arquivo \`materiais/lotes/${nome}.md\`. Em cada questão, confira se cada passo está certo, se a explicação é clara para o 9º ano e se falta ou sobra passo. Cada passo tem no máximo 30 palavras e uma conta curta. Não reescreva o que está bom. Devolva só uma tabela com: questão, passo, texto atual, texto proposto e motivo.`, '',
    'Depois, responda ao Claude, por exemplo: "aprovado", "aprovado menos 9N1.5_q051" ou a lista de correções.', ''];
  for (const [id, r] of lista) {
    const q = questoes.get(id);
    if (!q) continue;
    const certa = q.tipo === 'numerica' ? q.resposta : q.alternativas ? `${q.correta}) ${limparEnunciado(q.alternativas['ABCDE'.indexOf(q.correta)])}` : JSON.stringify(q.correta);
    md.push(`## ${id}`, '', `**Questão:** ${limparEnunciado(q.enunciado)}`, '', ...(q.figura?.descricao ? [`*Figura:* ${q.figura.descricao}`, ''] : []),
      `**Resposta:** ${certa}`, '', ...linhasDaResolucao(Array.isArray(r) ? r : []).map((l) => `- ${l}`), '');
  }
  writeFileSync(join(RAIZ, 'materiais', 'lotes', `${nome}.md`), md.join('\n'));
  console.log(`${problemas.length ? 'FALHA' : 'OK   '} ${lista.length} questões; ficha em materiais/lotes/${nome}.md`);
}
process.exitCode = problemas.length ? 1 : 0;
