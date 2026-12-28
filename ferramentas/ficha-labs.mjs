// Ficha com os textos dos 12 laboratórios, para o professor revisar com o Gemini.
// Uso: node ferramentas/ficha-labs.mjs [--substituir]
// Grava materiais/lotes/textos-laboratorios.md; ficha que já existe só é trocada com --substituir.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { textosDoCodigo } from './textos-do-codigo.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const JS = 'app-matematica-9ano/js';
const DESTINO = 'materiais/lotes/textos-laboratorios.md';

// Arquivos de cada laboratório (id de ui/labs-jogos.js).
const ARQUIVOS = {
  pizza: ['motor/lab-pizza.js', 'ui/labs/pizza.js'],
  porcentagem: ['motor/lab-porcentagem.js', 'ui/labs/porcentagem.js'],
  mercadinho: ['motor/lab-mercadinho.js', 'ui/labs/mercadinho.js'],
  medidas: ['motor/lab-medidas.js', 'ui/labs/medidas.js'],
  cartesiano: ['motor/lab-cartesiano.js', 'ui/labs/cartesiano.js'],
  equacao: ['motor/lab-equacao.js', 'ui/labs/equacao.js', 'motor/lab-segundo-grau.js', 'ui/labs/segundo-grau.js'],
  espaco: ['motor/lab-espaco.js', 'ui/labs/espaco.js'],
  sorte: ['motor/lab-sorte.js', 'ui/labs/sorte.js'],
  funcao: ['motor/lab-funcao.js', 'ui/labs/funcao.js'],
  queme: ['motor/lab-quem-e.js', 'ui/labs/queme.js'],
  sequencia: ['motor/lab-pitagoras.js', 'ui/labs/sequencia.js'],
  barras: ['motor/lab-barras.js', 'ui/labs/barras.js']
};
const COMUNS = ['ui/labs.js', 'ui/labs/moldura.js', 'ui/labs/cartao.js', 'ui/labs/pecas.js', 'ui/labs/plano.js'];

function parar(mensagem) {
  console.error(mensagem);
  process.exit(1);
}

if (existsSync(join(RAIZ, DESTINO)) && !process.argv.includes('--substituir')) {
  parar(`${DESTINO} já existe (pode ter anotações). Para gravar por cima, acrescente --substituir.`);
}

const lista = readFileSync(join(RAIZ, JS, 'ui/labs-jogos.js'), 'utf8');
const labs = [...lista.matchAll(/id: '([\w-]+)', cod: '(F9\.\d+)', titulo: '([^']+)', sub: '([^']+)'/g)]
  .map(([, id, cod, titulo, sub]) => ({ id, cod, titulo, sub }));

let total = 0;
function tabela(arquivos) {
  const vistos = new Set();
  let s = '| Onde | Texto |\n| :--- | :--- |\n';
  for (const arquivo of arquivos) {
    for (const t of textosDoCodigo(readFileSync(join(RAIZ, JS, arquivo), 'utf8'))) {
      if (vistos.has(t.texto)) continue;
      vistos.add(t.texto);
      total += 1;
      s += `| ${arquivo.split('/').pop()}:${t.linha} | ${t.texto.replaceAll('|', '\\|')} |\n`;
    }
  }
  return s;
}

let s = `# Textos dos 12 laboratórios: ficha para revisar com o Gemini

## Mensagem para o Gemini (copiar e colar)

> Sou professor de Matemática do 9º ano. Leia no projeto, no ramo teste, o arquivo \`materiais/lotes/textos-laboratorios.md\`. Ele tem os textos dos 12 laboratórios interativos do meu app. Confira: (1) o texto é claro e curto para um aluno do 9º ano; (2) a Matemática está correta; (3) a explicação do acerto e do erro ensina, sem entregar a resposta no erro; (4) o português está correto.
> Na ficha, […] é um número ou trecho que o app preenche na hora, e [um | outro] são as palavras que o app escolhe conforme o caso. Não mude esses colchetes. Não use emojis. Não reescreva o que está bom.
> Devolva só uma tabela do que mudar, com as colunas: laboratório, onde, texto atual, texto proposto e motivo.

A coluna **Onde** serve para o Claude Code achar o texto. Ficha gerada por \`ferramentas/ficha-labs.mjs\`; alguns pedaços soltos são partes de uma mesma frase montada na tela.
`;
for (const lab of labs) {
  const arquivos = ARQUIVOS[lab.id] ?? parar(`ERRO: o laboratório "${lab.id}" não está na lista de arquivos de ferramentas/ficha-labs.mjs.`);
  total += 2;
  s += `\n## ${lab.titulo}\n\nSubtítulo na lista: ${lab.sub}.\n\n${tabela(arquivos)}`;
}
s += `\n## Partes comuns a todos\n\n${tabela(COMUNS)}`;

writeFileSync(join(RAIZ, DESTINO), s);
console.log(`${DESTINO}: ${labs.length} laboratórios, ${total} textos`);
