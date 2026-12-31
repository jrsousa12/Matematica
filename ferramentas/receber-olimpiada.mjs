// Recebe um lote de 50 questões da OLITEF feito pelo Gemini (pedido em materiais/pedidos-gemini/olitef-lote-N.md).
// Uso (na raiz):
//   node ferramentas/receber-olimpiada.mjs <resposta.zip|resposta.json> --lote N   grava o rascunho e a ficha
//   node ferramentas/receber-olimpiada.mjs --lote N                                confere de novo o rascunho corrigido à mão
//   node ferramentas/receber-olimpiada.mjs --lote N --aprovar [--menos id,id]      põe no conteúdo (depois do "aprovado")
// Confere: a tabela do pedido (código, parte, dificuldade, letra e figura), formato, figuras, passos, repetidas, alternativa
// certa mais longa e a conta independente (calculo/olimpiadas*.mjs). NÃO confere se o motivo explica a alternativa nem a
// parte pedagógica: isso é leitura.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PASTA, RAIZ } from './conteudo/leitor.mjs';
import { blocoDaQuestao } from './conteudo/ficha-olimpiada.mjs';
import { lerOlimpiadas } from './conteudo/regras-olimpiadas.mjs';
import { caminhoDoPedido, conferirLote, lerRecebido, linhasDoPedido, mudancas } from './lote/olimpiada.mjs';
import { PROVAS } from '../app-matematica-9ano/js/motor/olimpiadas.js';

const args = process.argv.slice(2);
const valor = (nome) => { const i = args.indexOf(nome); return i < 0 ? '' : (args[i + 1] ?? ''); };
const arquivo = args[0]?.startsWith('--') ? '' : args[0], n = Number(valor('--lote'));
const sair = (msg) => { console.error(msg); process.exit(1); };
if (!PROVAS.olitef.temas[n - 1]) sair('Uso: node ferramentas/receber-olimpiada.mjs [resposta.zip|.json] --lote 1..5 [--aprovar [--menos ids]]');
if (!existsSync(caminhoDoPedido(RAIZ, n))) sair(`Não há pedido do lote ${n} em materiais/pedidos-gemini/.`);

const rascunho = join(PASTA, 'rascunho', `olitef-lote-${n}.json`), recebido = join(PASTA, 'rascunho', `olitef-lote-${n}.recebido.json`);
const ficha = join(RAIZ, 'materiais', 'lotes', `olitef-lote-${n}.md`), conteudo = join(PASTA, 'olimpiadas', 'olitef.json');
const gravar = (caminho, dados) => writeFileSync(caminho, `${JSON.stringify(dados, null, 1)}\n`);
const ler = (caminho) => JSON.parse(readFileSync(caminho, 'utf8'));

let atuais;
try {
  if (arquivo) {
    if (existsSync(rascunho)) sair(`Já existe o rascunho do lote ${n}. Apague conteudo-2027/rascunho/olitef-lote-${n}*.json para receber de novo.`);
    atuais = lerRecebido(arquivo);
  } else {
    if (!existsSync(rascunho)) sair(`Não há rascunho do lote ${n}. Passe o arquivo que o Gemini mandou.`);
    atuais = ler(rascunho);
  }
} catch (e) { sair(`ERRO: ${e.message}`); }

const pedido = linhasDoPedido(readFileSync(caminhoDoPedido(RAIZ, n), 'utf8'));
const fora = valor('--menos').split(',').filter(Boolean);
const { gerais, questoes } = conferirLote(atuais, pedido, n, lerOlimpiadas(PASTA));
const ruins = questoes.filter((x) => x.problemas.length), semConta = questoes.filter((x) => x.semConta);
gerais.forEach((g) => console.log(`AVISO ${g}`));
ruins.forEach((x) => console.log(`FALHA ${x.q.id}: ${x.problemas.join(' | ')}`));

if (args.includes('--aprovar')) {
  const entram = questoes.filter((x) => !fora.includes(x.q.id));
  const impedidas = entram.filter((x) => x.problemas.length || x.semConta);
  if (!entram.length || impedidas.length) sair(`Nada foi gravado: ${impedidas.map((x) => x.q.id).join(', ') || 'não sobrou questão'} ${impedidas.some((x) => x.semConta) ? '(há questão sem conta em ferramentas/calculo/)' : ''}`);
  gravar(conteudo, [...ler(conteudo), ...entram.map((x) => x.q)]);
  rmSync(rascunho); rmSync(recebido, { force: true });
  if (existsSync(ficha)) writeFileSync(ficha, readFileSync(ficha, 'utf8').replace(/\*\*Situação:.*?\*\*/, '**Situação: aprovado e no conteúdo.**'));
  console.log(`OK    ${entram.length} questões em conteudo-2027/olimpiadas/olitef.json.`);
  console.log('Falta: node ferramentas/olimpiadas.mjs, node ferramentas/publicar-conteudo.mjs, content_version e VERSAO do app.');
} else {
  if (arquivo) gravar(recebido, atuais);
  gravar(rascunho, atuais);
  const difs = mudancas(existsSync(recebido) ? ler(recebido) : atuais, atuais);
  const celula = (t) => String(t).replaceAll('|', '/');
  const md = [`# OLITEF, lote ${n} de 5: ${PROVAS.olitef.temas[n - 1].nome} (${atuais.length} questões)`, '',
    '**Situação: rascunho. Ainda não está no app.**',
    `${atuais.length - ruins.length} sem defeito e ${ruins.length} com defeito. ${semConta.length} ainda sem a conta de conferência.`,
    'A revisão pedagógica é do professor com o Gemini.', ''];
  if (gerais.length || ruins.length) md.push('## A corrigir', '', ...gerais.map((g) => `- ${g}`), ...ruins.map((x) => `- ${x.q.id}: ${x.problemas.join('; ')}`), '');
  if (difs.length) md.push('## O que foi ajustado no que chegou', '', '| Onde | Antes | Depois |', '| :--- | :--- | :--- |', ...difs.map((d) => `| ${d.map(celula).join(' | ')} |`), '');
  atuais.forEach((q) => md.push(...blocoDaQuestao(q)));
  writeFileSync(ficha, md.join('\n'));
  console.log(`OK    ${atuais.length} questões: ${atuais.length - ruins.length} sem defeito, ${ruins.length} com defeito, ${semConta.length} sem conta. Ficha: materiais/lotes/olitef-lote-${n}.md`);
}
process.exitCode = ruins.filter((x) => !fora.includes(x.q.id)).length ? 1 : 0;
