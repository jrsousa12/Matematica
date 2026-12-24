// Motor de estrutura do conteúdo 2027 (pasta conteudo-2027/, formato novo). O conteúdo antigo segue no conferir-estrutura.mjs.
// Uso (na raiz): node ferramentas/conferir-estrutura-2027.mjs [--detalhe]   (FALHA = defeito; AVISO = desequilíbrio para o professor decidir)
// A dificuldade fora de 8/4/3 sai numa linha só (meta nova de 18/12/2026, o banco ainda está se ajustando); --detalhe lista cada habilidade.
// Confere: leitura dos arquivos, indice.json igual à matriz (59 habilidades, bimestre e ordem), regras de cada tipo de questão,
// IDs e enunciados únicos, figuras válidas, lições em telas e, no conjunto, proporção de dificuldade, letras e V/F por habilidade.
import { lerConteudo, PASTA } from './conteudo/leitor.mjs';
import { conferirQuestao } from './conteudo/regras-questao.mjs';
import { chaveQuestao, conferirArquivoImagem, imagensSobrando } from './conteudo/regras-imagem.mjs';
import { join } from 'node:path';
import { conferirConjunto, conferirLicao, conferirLicoes } from './conteudo/regras-conjunto.mjs';
import { validar as validarFigura } from '../app-matematica-9ano/js/figuras/figuras.js';

const c = lerConteudo();
let falhas = 0, avisos = 0;
const falha = (m) => { falhas += 1; console.log(`FALHA ${m}`); };
const aviso = (m) => { avisos += 1; console.log(`AVISO ${m}`); };

c.erros.forEach(falha);

// Índice: as 59 habilidades da matriz, cada uma uma vez, com bimestre 1-4 e ordem sem repetição.
const codigosMatriz = new Set(c.matriz.map((h) => h.codigo));
const vistos = new Set(), ordens = new Set();
for (const h of c.indice.habilidades) {
  if (!codigosMatriz.has(h.codigo)) falha(`indice.json: ${h.codigo} não está na matriz`);
  if (vistos.has(h.codigo)) falha(`indice.json: ${h.codigo} repetida`);
  if (![1, 2, 3, 4].includes(h.bimestre) || !Number.isInteger(h.ordem)) falha(`indice.json: ${h.codigo} sem bimestre (1 a 4) ou ordem`);
  if (ordens.has(`${h.bimestre}-${h.ordem}`)) falha(`indice.json: ordem ${h.ordem} repetida no ${h.bimestre}º bimestre`);
  vistos.add(h.codigo); ordens.add(`${h.bimestre}-${h.ordem}`);
}
[...codigosMatriz].filter((k) => !vistos.has(k)).forEach((k) => falha(`indice.json: falta a habilidade ${k}`));

const ctx = { habilidades: new Set([...vistos].filter((k) => codigosMatriz.has(k))), validarFigura };
const PASTA_IMAGENS = join(PASTA, 'imagens');
const ids = new Map(), enunciados = new Map();
for (const q of c.questoes) {
  const nome = q.id ?? `(sem id em ${q.arquivo})`;
  conferirQuestao(q, ctx).forEach((p) => falha(`${nome}: ${p}`));
  const arq = conferirArquivoImagem(q, PASTA_IMAGENS);
  arq.problemas.forEach((p) => falha(`${nome}: ${p}`));
  arq.avisos.forEach((a) => aviso(`${nome}: ${a}`));
  if (ids.has(q.id)) falha(`${nome}: ID repetido (também em ${ids.get(q.id)})`);
  ids.set(q.id, q.arquivo);
  const chave = chaveQuestao(q);
  if (enunciados.has(chave)) falha(`${nome}: enunciado igual ao de ${enunciados.get(chave)}`);
  enunciados.set(chave, nome);
}
imagensSobrando(c.questoes, PASTA_IMAGENS).forEach(aviso);
for (const l of c.licoes) conferirLicao(l, ctx).forEach((p) => falha(`lição ${l.id ?? '?'} (${l.arquivo}): ${p}`));
conferirLicoes(c.licoes).forEach(falha);
const DIFICULDADE = /questões (fáceis|médias|difíceis) \(alvo/;
const doConjunto = conferirConjunto(c.questoes);
doConjunto.filter((a) => !DIFICULDADE.test(a)).forEach(aviso);
const dificuldade = doConjunto.filter((a) => DIFICULDADE.test(a));
if (dificuldade.length) {
  const habs = new Set(dificuldade.map((a) => a.split(':')[0])).size;
  console.log(`AVISO dificuldade: ${habs} habilidade(s) fora de 50% fáceis, 30% médias e 20% difíceis (25/15/10 em 50) (rode com --detalhe para a lista)`);
  if (process.argv.includes('--detalhe')) dificuldade.forEach((a) => console.log(`       ${a}`));
}

const porTipo = {};
c.questoes.forEach((q) => { porTipo[q.tipo] = (porTipo[q.tipo] ?? 0) + 1; });
const resumo = Object.entries(porTipo).map(([t, n]) => `${t} ${n}`).join(', ') || 'nenhuma';
if (!falhas && !avisos) console.log(`OK     estrutura 2027: ${c.questoes.length} questões (${resumo}), ${c.licoes.length} lições, ${vistos.size} habilidades no índice`);
console.log(falhas ? `\n${falhas} falha(s), ${avisos} aviso(s).` : avisos ? `\n${avisos} aviso(s).` : '\nTudo certo.');
process.exitCode = falhas ? 1 : 0; // sem process.exit: ele pode cortar o fim da saída quando outro programa a lê
