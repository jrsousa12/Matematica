// Ficha com os textos das "Contas do dia" (explicações e nomes dos erros), para o professor revisar com o Gemini.
// Uso: node ferramentas/ficha-contas.mjs [--substituir]
// Grava materiais/lotes/textos-contas.md; ficha que já existe só é trocada com --substituir. As contas são as do próprio app.
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEGRAUS, contaDe } from '../app-matematica-9ano/js/motor/contas.js';

const DESTINO = 'materiais/lotes/textos-contas.md';
const ARQUIVO = join(dirname(fileURLToPath(import.meta.url)), '..', DESTINO);

// Exemplos escolhidos para mostrar todas as explicações que o app sabe dar
const EXEMPLOS = [
  ['soma:47:38', 'soma:378:43', 'menos:62:28', 'menos:302:147', 'menos:628:83'],
  ['tabuada:7:10', 'tabuada:2:7', 'tabuada:5:8', 'tabuada:7:9', 'tabuada:3:7', 'tabuada:4:8', 'tabuada:6:7', 'tabuada:7:7', 'tabuada:7:8', 'tabuada:8:8'],
  ['vezes:47:6', 'vezes:24:13'],
  ['dividir:612:6', 'dividir:72:4', 'dividir:240:3'],
  ['ordem:mais_vezes:4:3:5', 'ordem:menos_vezes:25:2:6', 'ordem:parenteses:2:3:4', 'ordem:mais_dividir:9:18:3', 'ordem:menos_mais:14:3:9', 'ordem:dividir_vezes:24:4:2'],
  ['dsoma:2,7:1,5', 'dsoma:3,5:1,25', 'dmenos:9,7:1,8', 'dmenos:5:1,25'],
  ['dvezes:0,5:0,3', 'dvezes:3,4:6', 'dvezes:3,4:10', 'dvezes:4,1:100', 'ddividir:4,8:6', 'ddividir:3:0,5', 'ddividir:3,4:10'],
  ['fsoma:1/2:1/3', 'fsoma:1/6:1/3', 'fsoma:2/7:3/7', 'fmenos:3/5:1/2', 'fvezes:2/7:6/7', 'fdividir:1/2:3/4', 'fde:3/4:20'],
  ['sinais:-7:+:3', 'sinais:-3:+:8', 'sinais:5:-:9', 'sinais:-4:-:6', 'sinais:6:-:-2', 'sinais:-3:+:-5'],
  ['svezes:-4:6', 'svezes:-4:-6', 'sdividir:-24:6'],
];

if (existsSync(ARQUIVO) && !process.argv.includes('--substituir')) {
  console.error(`${DESTINO} já existe (pode ter anotações). Para gravar por cima, acrescente --substituir.`);
  process.exit(1);
}

let n = 0;
const linha = (id) => {
  const c = contaDe(id), porTitulo = new Map();
  n += 1;
  for (const e of c.erros) porTitulo.set(e.titulo, [...(porTitulo.get(e.titulo) ?? []), e.resposta]);
  const erros = [...porTitulo].map(([t, r]) => `${r.join(' ou ')}: ${t}`).join('<br>');
  return `| ${n} | ${c.texto} = ${c.certa} | ${c.passos.join('<br>')} | ${erros} | |`;
};
const partes = DEGRAUS.map((d, i) => `## Degrau ${i + 1}: ${d.nome}\n\n| Nº | Conta | Explicação que aparece quando erra | Resposta errada e o título que aparece | Correção |\n| :-: | :--- | :--- | :--- | :--- |\n${EXEMPLOS[i].map(linha).join('\n')}\n`);

writeFileSync(ARQUIVO, `# Textos das "Contas do dia": ficha para revisar com o Gemini

## Mensagem para o Gemini (copiar e colar)

> Você é professor de Matemática do 9º ano. Abaixo estão os textos de um treino diário de contas para alunos com dificuldade nas operações básicas. Quando o aluno erra, o app mostra um título com o erro reconhecido e a conta resolvida em passos curtos. Revise só os textos: clareza para um aluno de 14 anos, linguagem de sala de aula, português e correção matemática. Não mude os números das contas nem o tipo de erro. Não use as palavras "básico" nem "reforço" e nunca culpe o aluno. Os números mudam a cada dia: a correção precisa servir para qualquer conta do mesmo tipo. Responda só com as linhas que mudam: número da linha, texto de hoje e texto novo.

Os textos saem do próprio app. Os números são exemplos.

${partes.join('\n')}`);
console.log(`${DESTINO}: ${DEGRAUS.length} degraus, ${n} contas de exemplo.`);
