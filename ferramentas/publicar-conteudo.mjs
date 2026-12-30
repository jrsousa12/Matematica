// Publica o conteúdo 2027 dentro do app: copia conteudo-2027/ (a única fonte, onde se edita) para
// app-matematica-9ano/js/data/2027/, um arquivo por bimestre, que o celular baixa e guarda.
// Desde a Fase 5, grava a mesma cópia em painel-professor-9ano/js/data/2027/ e copia os motores de código
// (liberação, simulado e distratores) para painel-professor-9ano/js/compartilhado/ (ver conteudo/copia-painel.mjs).
// Uso (na raiz): node ferramentas/publicar-conteudo.mjs   (rodar sempre que conteudo-2027/ mudar;
// o conferir-versoes.mjs acusa FALHA se a cópia do app estiver velha). Nada em conteudo-2027/ é alterado.
// Saída: indice.json (versão, habilidades e resumo dos bimestres) e bimestre-1.json a bimestre-4.json
// ({ bimestre, questoes, licoes }), um item por linha para a diferença no git ficar legível; e abertas.json (atividades abertas,
// F10.4): no app, só a pergunta; no painel, também a resposta esperada e o que observar. olimpiadas.json (OBMEP e OLITEF) vai ao app e ao painel.
import { writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { lerConteudo, RAIZ, PASTA } from './conteudo/leitor.mjs';
import { lerImagens, listaDoBimestre, gravarImagens, DESTINO_IMAGENS, DESTINO_IMAGENS_PAINEL } from './conteudo/publicar-imagens.mjs';
import { lerAbertas, paraOApp, paraOPainel, problemasDasAbertas } from './conteudo/regras-abertas.mjs';
import { lerOlimpiadas, problemasDasOlimpiadas } from './conteudo/regras-olimpiadas.mjs';
import { gerarCopiaMotores, PASTA_COMPARTILHADA } from './conteudo/copia-painel.mjs';

export const DESTINO = join(RAIZ, 'app-matematica-9ano', 'js', 'data', '2027');
export const DESTINO_PAINEL = join(RAIZ, 'painel-professor-9ano', 'js', 'data', '2027');
export const BIMESTRES = [1, 2, 3, 4];

// Tira os campos que o leitor acrescenta (de qual arquivo veio) e a "conta" (só serve ao conferir-calculo), que não fazem parte do app.
const limpar = ({ arquivo: _a, habilidadeDoArquivo: _h, conta: _c, ...item }) => item;

// Marca do conteúdo: muda sozinha quando qualquer texto muda. É por ela que o celular sabe que precisa trocar as lições e questões
// guardadas (js/db/seed-2027.js). Vai em cada bimestre e no índice, para o celular notar se baixou um bimestre velho.
const marcaDe = (texto) => createHash('sha256').update(texto).digest('hex').slice(0, 12);

const lista = (itens) => (itens.length ? `[\n${itens.map((i) => JSON.stringify(i)).join(',\n')}\n]` : '[]');

// Devolve { erros, arquivos: { 'indice.json': texto, 'bimestre-1.json': texto, ... }, painel (os mesmos, com o abertas.json completo), imagens: { 'habilidade/id.svg': Buffer } } sem gravar nada.
// Imagens (6.1c): cada bimestre do indice.json ganha "imagens" (a lista que o celular usa para saber o que baixar), só se tiver alguma.
export function gerarPublicacao(pasta) {
  const c = lerConteudo(pasta);
  const { arquivos: imagens, erros: errosImagem } = lerImagens(c.questoes, join(pasta ?? PASTA, 'imagens'));
  const bimestreDe = new Map(c.indice.habilidades.map((h) => [h.codigo, h.bimestre]));
  const arquivos = {};
  const resumo = [];
  for (const b of BIMESTRES) {
    const doBim = (item) => bimestreDe.get(item.habilidade) === b;
    const questoes = c.questoes.filter(doBim).map(limpar);
    const licoes = c.licoes.filter(doBim).map(limpar);
    const nome = `bimestre-${b}.json`;
    const corpo = `"questoes": ${lista(questoes)},\n"licoes": ${lista(licoes)}\n}\n`;
    const marca = marcaDe(corpo);
    arquivos[nome] = `{\n"bimestre": ${b},\n"marca": "${marca}",\n${corpo}`;
    const listaImagens = listaDoBimestre(imagens, questoes);
    resumo.push({ numero: b, arquivo: nome, questoes: questoes.length, licoes: licoes.length, marca, ...(listaImagens.length ? { imagens: listaImagens } : {}) });
  }
  const indice = {
    content_version: c.indice.content_version,
    origem: 'gerado por ferramentas/publicar-conteudo.mjs a partir de conteudo-2027/ (não editar à mão)',
    bimestres: resumo,
    habilidades: c.indice.habilidades.map(({ codigo, titulo, bimestre, ordem }) => ({ codigo, titulo, bimestre, ordem }))
  };
  const marca = marcaDe(JSON.stringify([indice.content_version, resumo.map((b) => b.marca), indice.habilidades]));
  arquivos['indice.json'] = `{\n"content_version": ${JSON.stringify(indice.content_version)},\n"marca": "${marca}",\n"origem": ${JSON.stringify(indice.origem)},\n` +
    `"bimestres": ${lista(indice.bimestres)},\n"habilidades": ${lista(indice.habilidades)}\n}\n`;
  const abertas = lerAbertas(pasta ?? PASTA);
  arquivos['abertas.json'] = `${lista(abertas.map(paraOApp))}\n`;
  const olimpiadas = lerOlimpiadas(pasta ?? PASTA); // B3 e C1: arquivo à parte, só no app (não entra em missão nem em simulado comum)
  arquivos['olimpiadas.json'] = `${lista(olimpiadas)}\n`;
  const painel = { ...arquivos, 'abertas.json': `${lista(abertas.map(paraOPainel))}\n` };
  return { erros: [...c.erros, ...errosImagem, ...problemasDasAbertas(abertas, bimestreDe), ...problemasDasOlimpiadas(olimpiadas)], arquivos, painel, imagens };
}

if (process.argv[1]?.endsWith('publicar-conteudo.mjs')) {
  const { erros, arquivos, painel, imagens } = gerarPublicacao();
  if (erros.length) { erros.forEach((e) => console.log(`FALHA  ${e}`)); process.exit(1); }
  for (const [pasta, textos] of [[DESTINO, arquivos], [DESTINO_PAINEL, painel]]) {
    mkdirSync(pasta, { recursive: true });
    for (const velho of readdirSync(pasta)) if (!textos[velho]) rmSync(join(pasta, velho));
    for (const [nome, texto] of Object.entries(textos)) writeFileSync(join(pasta, nome), texto);
  }
  for (const pasta of [DESTINO_IMAGENS, DESTINO_IMAGENS_PAINEL]) gravarImagens(pasta, imagens);
  for (const [nome, texto] of Object.entries(gerarCopiaMotores())) {
    mkdirSync(join(PASTA_COMPARTILHADA, nome, '..'), { recursive: true });
    writeFileSync(join(PASTA_COMPARTILHADA, nome), texto);
  }
  console.log(`OK     ${Object.keys(arquivos).length} arquivos em js/data/2027/ do app e do painel; ${Object.keys(imagens).length} imagens em imagens/2027/; motores copiados para o painel`);
}
