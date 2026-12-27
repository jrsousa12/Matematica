// Ficha dos jogos rápidos de um bimestre (Decida rápido, Classifique e Qual é?) para o professor revisar
// com o Gemini. Uso: node ferramentas/ficha-jogos.mjs --bimestre N [--substituir]
// Grava materiais/lotes/jogos-Nbim.md; ficha que já existe só é trocada com --substituir.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const DADOS = 'app-matematica-9ano/js/data';
const ler = (rel) => readFileSync(join(RAIZ, rel), 'utf8');
const lerJson = (rel) => JSON.parse(ler(rel));

function parar(mensagem) {
  console.error(mensagem);
  process.exit(1);
}

const argv = process.argv.slice(2);
const n = Number(argv[argv.indexOf('--bimestre') + 1]);
if (!argv.includes('--bimestre') || ![1, 2, 3, 4].includes(n)) {
  parar('Uso: node ferramentas/ficha-jogos.mjs --bimestre N [--substituir]   (N de 1 a 4)');
}
const destino = `materiais/lotes/jogos-${n}bim.md`;
if (existsSync(join(RAIZ, destino)) && !argv.includes('--substituir')) {
  parar(`${destino} já existe (pode ter anotações). Para gravar por cima, acrescente --substituir.`);
}

const habs = lerJson('conteudo-2027/indice.json').habilidades.filter((h) => h.bimestre === n).sort((a, b) => a.ordem - b.ordem);
const versao = ler('app-matematica-9ano/sw.js').match(/mat9-v([\d.]+)/)[1];
const doBimestre = (lista) => habs.flatMap((h) => lista.filter((x) => x.habilidade === h.codigo));
const modos = doBimestre(lerJson(`${DADOS}/jogos-decida.json`).modos);
const conjuntos = doBimestre(lerJson(`${DADOS}/jogos-classifique.json`).conjuntos);
const itens = doBimestre(lerJson(`${DADOS}/jogos-pistas.json`).itens);

const celula = (t) => String(t).replaceAll('|', '\\|');
function rotulo(opcoes, id, onde) {
  const opcao = opcoes.find((o) => o.id === id);
  if (!opcao) parar(`ERRO: ${onde} tem o gabarito "${id}", que não é nenhuma das opções.`);
  return opcao.rotulo;
}

let s = `# Jogos do ${n}º bimestre (app ${versao}): ficha para revisar com o Gemini

**O que pedir ao Gemini:** se o texto é claro para o 9º ano, se há uma única resposta certa e se o porquê ensina. Devolver a lista do que mudar, por habilidade e item.

Habilidades: ${habs.map((h) => `${h.codigo} (${h.titulo})`).join('; ')}.

Gerada por \`ferramentas/ficha-jogos.mjs\` a partir dos arquivos \`jogos-*.json\`. Traz tudo o que os três jogos têm nessas habilidades.

## Decida rápido
`;
for (const m of modos) {
  s += `\n### ${m.habilidade}: ${m.pergunta}\n\n| # | Item | Certa | Porquê |\n| :-: | :--- | :--- | :--- |\n`;
  m.itens.forEach((i, k) => {
    s += `| ${k + 1} | ${celula(i.texto)} | ${celula(rotulo(m.opcoes, i.certa, `${m.id}, item ${k + 1}`))} | ${celula(i.porque)} |\n`;
  });
}
s += '\n## Classifique\n';
for (const c of conjuntos) {
  c.itens.forEach((i) => rotulo(c.caixas, i.caixa, `${c.id}, item "${i.texto}"`));
  s += `\n### ${c.habilidade}: ${c.titulo}\n\nDica: ${c.dica}\n\n`;
  s += c.caixas.map((b) => `- **${b.rotulo}:** ${c.itens.filter((i) => i.caixa === b.id).map((i) => i.texto).join(' · ')}`).join('\n') + '\n';
}
s += '\n## Qual é?\n';
for (const i of itens) {
  const pistas = i.pistas.map((p, k) => `${k + 1}. ${p}`).join('\n');
  s += `\n### ${i.habilidade} · ${i.id}: ${i.pergunta}\n\n${pistas}\n\n**Certa:** ${i.opcoes[0]}. Outras: ${i.opcoes.slice(1).join(' · ')}.\nPorquê: ${i.porque}\n`;
}

writeFileSync(join(RAIZ, destino), s);
console.log(`${destino}: ${modos.length} modos, ${conjuntos.length} conjuntos e ${itens.length} itens do Qual é?`);
