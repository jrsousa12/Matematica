// Comandos usados do jeito errado e defeitos plantados (Testes T8): cada comando precisa explicar o uso, recusar
// o que está errado e cada conferidor precisa acusar o defeito. Tudo numa cópia do repositório.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { novaCaixa } from './caixa.mjs';

let cx;
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());

const falhou = (r, padrao) => { assert.notEqual(r.status, 0, r.saida); assert.match(r.saida, padrao); };

test('comandos sem os argumentos obrigatórios mostram o uso e saem com erro', () => {
  falhou(cx.rodar(['ferramentas/gerar-pedido-ia.mjs']), /Uso:/);
  falhou(cx.rodar(['ferramentas/receber-lote.mjs']), /Uso:/);
  falhou(cx.rodar(['ferramentas/converter-professor.mjs']), /Uso:/);
  falhou(cx.rodar(['ferramentas/extrair-zip.mjs']), /Uso:/);
  falhou(cx.rodar(['ferramentas/converter-professor.mjs', 'nao-existe.md']), /não encontrado/);
  falhou(cx.rodar(['ferramentas/gerar-codigo-simulado.mjs', '--bimestre', '1', '--habilidades', '9Z9.9']), /Não deu para gerar/);
});

test('figura.mjs: sem comando mostra a ajuda; ver aceita dados em JSON e em arquivo', async () => {
  assert.match(cx.rodar(['ferramentas/figuras/figura.mjs']).saida, /listar/);
  const { MOLDES } = await import('../../app-matematica-9ano/js/figuras/figuras.js');
  const dados = JSON.stringify(MOLDES.reta_numerica.exemplo);
  const desenhou = (r) => { assert.equal(r.status, 0, r.saida); assert.doesNotMatch(r.saida, /não existe/); assert.match(r.saida, /reta_numerica\.html/); };
  desenhou(cx.rodar(['ferramentas/figuras/figura.mjs', 'ver', 'reta_numerica', dados]));
  cx.escrever('dados-figura.json', dados);
  desenhou(cx.rodar(['ferramentas/figuras/figura.mjs', 'ver', 'reta_numerica', 'dados-figura.json']));
});

test('gerar-variacoes: lista os modelos e grava as fichas de amostra', () => {
  assert.match(cx.rodar(['ferramentas/gerar-variacoes.mjs', '--listar']).saida, /Modelos de variação disponíveis/);
  assert.match(cx.rodar(['ferramentas/gerar-variacoes.mjs', '--amostra-todos']).saida, /fichas em materiais\/modelos-variacao/);
  assert.match(cx.ler('materiais/modelos-variacao/INDICE.md'), /Modelos de variação/);
  const r = cx.rodar(['ferramentas/gerar-variacoes.mjs', '--modelo', 'divisor-de-um-numero', '--amostra']);
  assert.match(r.saida, /ficha do modelo/);
  assert.match(cx.ler('materiais/modelos-variacao/divisor-de-um-numero.md'), /Cinco exemplos sorteados/);
});

test('converter-professor: converte, recusa habilidade inexistente e linha sem rótulo', () => {
  const q = (hab) => `Habilidade: ${hab}\n\n## Questão\nTipo: verdadeiro ou falso\nDificuldade: fácil\nEnunciado: O número 7 é primo.\nGabarito: verdadeiro\nAcertou: Certo: 7 só tem os divisores 1 e 7.\nErrou: 7 só é divisível por 1 e por ele mesmo.\n`;
  cx.escrever('prof-ok.md', q('9N1.5'));
  let r = cx.rodar(['ferramentas/converter-professor.mjs', 'prof-ok.md', '--lote', 'caixa-prof']);
  assert.equal(r.status, 0, r.saida);
  assert.equal(cx.lerJson('conteudo-2027/rascunho/caixa-prof.json').length, 1);
  cx.escrever('prof-hab.md', q('9Z9.9'));
  falhou(cx.rodar(['ferramentas/converter-professor.mjs', 'prof-hab.md']), /habilidade 9Z9\.9 não existe/);
  cx.escrever('prof-repetida.md', q('9N1.5'));
  falhou(cx.rodar(['ferramentas/converter-professor.mjs', 'prof-repetida.md']), /RECUSADA #1: enunciado igual/);
  cx.escrever('prof-solto.md', q('9N1.5').replace('## Questão\n', '## Questão\ntexto solto sem rótulo\n').replace('7 é primo', '11 é primo'));
  falhou(cx.rodar(['ferramentas/converter-professor.mjs', 'prof-solto.md']), /não entendi "texto solto/);
  cx.escrever('prof-vazio.md', 'nada aqui');
  falhou(cx.rodar(['ferramentas/converter-professor.mjs', 'prof-vazio.md']), /Nenhuma questão/);
});

test('extrair-zip: lista, extrai com filtro e recusa pasta que não está vazia', () => {
  const zip = join(cx.pasta, 'teste.zip');
  spawnSync('python3', ['-c', `import zipfile\nz=zipfile.ZipFile(${JSON.stringify(zip)},'w',zipfile.ZIP_DEFLATED)\nz.writestr('a.json','{"x":1}')\nz.writestr('b.txt','oi')\nz.close()`]);
  assert.match(cx.rodar(['ferramentas/extrair-zip.mjs', 'teste.zip', '--listar']).saida, /a\.json/);
  const r = cx.rodar(['ferramentas/extrair-zip.mjs', 'teste.zip', '--para', 'zip-saida', '--so', '.json']);
  assert.match(r.saida, /1 arquivo\(s\) em zip-saida; 1 pulado/);
  assert.equal(cx.ler('zip-saida/a.json'), '{"x":1}');
  falhou(cx.rodar(['ferramentas/extrair-zip.mjs', 'teste.zip', '--para', 'zip-saida']), /não está vazia/);
});

test('lacunas.mjs sem medição avisa que precisa medir antes; com ela, lista as linhas', () => {
  falhou(cx.rodar(['ferramentas/cobertura/lacunas.mjs']), /Sem medição/);
  cx.escrever('ferramentas/saida/cobertura/relatorio.json', [{ arquivo: 'ferramentas/buscar.mjs', total: { linhas: 3, cobertas: 2, faltam: '2', pct: 67 } }]);
  const r = cx.rodar(['ferramentas/cobertura/lacunas.mjs', 'buscar']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /1 linha\(s\) em 1 arquivo\(s\)[\s\S]*ferramentas\/buscar\.mjs/);
  cx.apagar('ferramentas/saida/cobertura');
});

test('caixa: trocar um trecho que não existe é erro', () => {
  assert.throws(() => cx.trocar('HANDOFF.md', 'trecho que não existe em lugar nenhum', 'x'), /trecho não encontrado/);
});

test('defeitos plantados: cada conferidor acusa o seu', () => {
  // migração: uma questão antiga fica sem habilidade e o encaixe cita uma que não existe
  cx.trocar('materiais/encaixe-questoes.md', '| 57 | b01: 01, 02,', '| 57 | b01: 99, 02,');
  falhou(cx.rodar(['ferramentas/migrar-2027.mjs', '--teste']), /FALHA sem habilidade no encaixe: b01_q01[\s\S]*FALHA no encaixe, mas não existem no app: b01_q99/);
  // versões: VERSAO do sw.js diferente do content_version
  cx.trocar('app-matematica-9ano/sw.js', "const VERSAO = 'mat9-v", "const VERSAO = 'mat9-v0.0.0-");
  falhou(cx.rodar(['ferramentas/conferir-versoes.mjs']), /não combina com VERSAO/);
  // catálogo de figuras mexido à mão
  cx.escrever('ferramentas/figuras/FIGURAS.md', `${cx.ler('ferramentas/figuras/FIGURAS.md')}\nlinha a mais\n`);
  falhou(cx.rodar(['ferramentas/conferir-figuras.mjs']), /catálogo FIGURAS\.md desatualizado/);
});

test('lote com mais da metade da habilidade vinda de variação ganha aviso', () => {
  // o aviso conta o banco e os rascunhos da habilidade: na cópia, a 9N1.2 fica com 5 questões e sem rascunho (o teste não depende do tamanho do banco)
  cx.apagar('conteudo-2027/rascunho/pacote-1912-9N1.2.json');
  const banco = JSON.parse(cx.ler('conteudo-2027/questoes/9N1.2.json'));
  cx.escrever('conteudo-2027/questoes/9N1.2.json', JSON.stringify(Array.isArray(banco) ? banco.slice(0, 5) : { ...banco, questoes: banco.questoes.slice(0, 5) }, null, 2));
  assert.equal(cx.rodar(['ferramentas/gerar-variacoes.mjs', '--modelo', 'compor-decimal', '--quantidade', '12', '--semente', '3', '--lote', 'caixa-v1']).status, 0);
  const r = cx.rodar(['ferramentas/gerar-variacoes.mjs', '--modelo', 'valor-posicional-decimal', '--quantidade', '12', '--semente', '3', '--lote', 'caixa-v2']);
  assert.match(r.saida + cx.ler('materiais/lotes/caixa-v2.md'), /viriam de variação \(mais da metade\)/);
});

test('conta escrita à mão inválida é acusada pelo conferidor de cálculo', () => {
  cx.trocar('ferramentas/calculo/solucoes.mjs', 'export const SOLUCOES = {', "export const SOLUCOES = {\n  b01_q01: '2 +* 3',");
  assert.match(cx.rodar(['ferramentas/conferir-calculo.mjs']).saida, /solucao escrita invalida/);
});

test('imagem de questão no conferir-estrutura-2027: aviso de peso não barra; SVG com script e arquivo ausente barram', () => {
  const arq = 'conteudo-2027/questoes/9N1.5.json';
  const lista = cx.lerJson(arq);
  const i = lista.findIndex((q) => q.tipo === 'verdadeiro_falso');
  const q = lista[i];
  const svg = (extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="#fff"/>${extra}</svg>\n`;
  const grava = (texto, nome = `${q.id}.svg`) => {
    mkdirSync(join(cx.pasta, 'conteudo-2027/imagens/9N1.5'), { recursive: true });
    writeFileSync(join(cx.pasta, 'conteudo-2027/imagens/9N1.5', nome), texto);
  };
  lista[i] = { ...q, imagem: { arquivo: `${q.id}.svg`, descricao: 'Reta numérica de 0 a 10 com o ponto 3 marcado.', fonte: 'gemini' } };
  cx.escrever(arq, lista);
  falhou(cx.rodar(['ferramentas/conferir-estrutura-2027.mjs']), new RegExp(`FALHA.*${q.id}.*não encontrado`));
  grava(svg('<script>alert(1)</script>'));
  falhou(cx.rodar(['ferramentas/conferir-estrutura-2027.mjs']), new RegExp(`FALHA.*${q.id}.*<script>`));
  grava(svg(`<!-- ${'x'.repeat(100 * 1024)} -->`));
  grava(svg(), '9N1.5_q999.svg');
  const r = cx.rodar(['ferramentas/conferir-estrutura-2027.mjs']);
  assert.equal(r.status, 0, r.saida.slice(-1500));
  assert.match(r.saida, new RegExp(`AVISO ${q.id}: imagem: 1\\d\\d KB`));
  assert.match(r.saida, /AVISO imagens\/9N1\.5\/9N1\.5_q999\.svg: nenhuma questão usa/);
  cx.escrever(arq, [...lista.slice(0, i), q, ...lista.slice(i + 1)]);   // devolve a caixa ao normal para os próximos testes
  cx.apagar('conteudo-2027/imagens');
});

test('defeitos plantados no conteúdo 2027: gabarito trocado e questão com 3 alternativas', () => {
  const arq = 'conteudo-2027/questoes/9N1.5.json';
  const lista = cx.lerJson(arq);
  const i = lista.findIndex((q) => q.tipo === 'multipla_escolha' && q.conta === undefined);
  const q = lista[i];
  const outra = 'ABCD'.split('').find((l) => l !== q.correta);
  lista[i] = { ...q, correta: outra };
  cx.escrever(arq, lista);
  falhou(cx.rodar(['ferramentas/conferir-calculo.mjs', '--2027']), new RegExp(`FALHA.*${q.id}`));
  lista[i] = { ...q, alternativas: q.alternativas.slice(0, 3) };
  cx.escrever(arq, lista);
  falhou(cx.rodar(['ferramentas/conferir-estrutura-2027.mjs']), new RegExp(`FALHA.*${q.id}`));
});

test('defeito plantado: o mesmo leia_mais em 3 lições faz o conferidor de teoria 2027 acusar', () => {
  const arq = 'conteudo-2027/licoes/9N1.5.json';
  const lista = cx.lerJson(arq);
  for (const l of lista.slice(0, 3)) l.leia_mais = ['Texto colado no lugar errado.'];
  cx.escrever(arq, lista);
  falhou(cx.rodar(['ferramentas/conferir-teoria-2027.mjs']), /FALHA o mesmo "leia_mais" aparece em 3 lições/);
});
