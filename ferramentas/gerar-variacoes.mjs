// Gerador por variação: sorteia questões a partir de um modelo (números sorteados, erros típicos calculados) e grava o RASCUNHO.
// Uso (na raiz):
//   node ferramentas/gerar-variacoes.mjs --listar
//   node ferramentas/gerar-variacoes.mjs --modelo <nome> --quantidade 8 [--semente 7] [--lote nome]   (máximo 12 por modelo, somando o que já existe)
//   node ferramentas/gerar-variacoes.mjs --modelo <nome> --amostra   (grava materiais/modelos-variacao/<nome>.md para o professor aprovar o modelo)
//   node ferramentas/gerar-variacoes.mjs --amostra-todos             (uma ficha por modelo + índice)
// Mesma semente = mesmo lote. Nada entra no app antes do aprovar-lote.mjs.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';
import { carregarModelos, fichaDoModelo } from './geradores/registro.mjs';
import { gerarQuestoes, MAXIMO_POR_MODELO } from './geradores/motor.mjs';
import { registrarLote, lerRascunhos, dataLocal } from './lote/gravar.mjs';

const arg = (nome) => { const i = process.argv.indexOf(`--${nome}`); return i > 0 ? process.argv[i + 1] : undefined; };
const tem = (nome) => process.argv.includes(`--${nome}`);
const modelos = await carregarModelos();
const pastaFichas = join(RAIZ, 'materiais', 'modelos-variacao');

if (tem('listar') || (!arg('modelo') && !tem('amostra-todos'))) {
  console.log('Modelos de variação disponíveis:');
  modelos.forEach((m) => console.log(`  ${m.habilidade.padEnd(7)} ${m.nome}  (${m.tipo}, ${m.dificuldade})`));
  console.log('\nUso: node ferramentas/gerar-variacoes.mjs --modelo <nome> --quantidade 8 [--semente 7]  |  --amostra  |  --amostra-todos');
  process.exit(0);
}
if (tem('amostra-todos')) {
  mkdirSync(pastaFichas, { recursive: true });
  const linhas = ['# Modelos de variação do 1º bimestre (para o professor aprovar)', '',
    'Cada ficha mostra a regra, os erros previstos e 5 exemplos sorteados. Aprove o **modelo**; os lotes dele não precisam ser lidos questão a questão.', ''];
  for (const m of modelos) {
    writeFileSync(join(pastaFichas, `${m.nome}.md`), fichaDoModelo(m));
    linhas.push(`- ${m.habilidade}: [${m.nome}](${m.nome}.md) (${m.tipo}, ${m.dificuldade}): ${m.descricao}`);
  }
  writeFileSync(join(pastaFichas, 'INDICE.md'), linhas.join('\n') + '\n');
  console.log(`OK     ${modelos.length} fichas em materiais/modelos-variacao/ (INDICE.md lista todas)`);
  process.exit(0);
}
const modelo = modelos.find((m) => m.nome === arg('modelo'));
if (!modelo) { console.log(`Modelo "${arg('modelo')}" não existe. Rode com --listar.`); process.exit(1); }
if (tem('amostra')) {
  mkdirSync(pastaFichas, { recursive: true });
  writeFileSync(join(pastaFichas, `${modelo.nome}.md`), fichaDoModelo(modelo));
  console.log(`OK     ficha do modelo em materiais/modelos-variacao/${modelo.nome}.md`);
  process.exit(0);
}
const quantidade = Number(arg('quantidade') ?? 8), semente = Number(arg('semente') ?? 1);
if (!Number.isInteger(quantidade) || quantidade < 1) { console.log('--quantidade precisa ser um número inteiro (1 ou mais).'); process.exit(1); }
const lote = (arg('lote') ?? `${modelo.nome}-${dataLocal()}`).replace(/[^\w.-]/g, '-');
const referencia = `modelo ${modelo.nome}`;
const jaTem = [...lerConteudo().questoes, ...lerRascunhos(lote)].filter((q) => q.fonte?.referencia === referencia).length;
const vagas = MAXIMO_POR_MODELO - jaTem;
if (vagas <= 0) { console.log(`FALHA o modelo ${modelo.nome} já tem ${jaTem} questões (máximo ${MAXIMO_POR_MODELO}). Use outro modelo ou outra fonte.`); process.exit(1); }
const pedir = Math.min(quantidade, vagas);
if (pedir < quantidade) console.log(`AVISO o modelo já tem ${jaTem} questões; gerando só ${pedir} (máximo ${MAXIMO_POR_MODELO} por modelo).`);
const { itens } = gerarQuestoes(modelo, pedir, semente);
if (itens.length < pedir) console.log(`AVISO o modelo só conseguiu ${itens.length} questões diferentes (acabaram as combinações).`);
const r = registrarLote({ itens, habilidade: modelo.habilidade, lote, origem: `Gerado por variação (${referencia}, semente ${semente})` });
process.exit(r.recusadas.length ? 2 : 0);
