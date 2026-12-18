// Publicação das imagens das questões (Fase 6, passo 6.1c, plano materiais/plano-fase6-motores.md; só SVG).
// Fonte: conteudo-2027/imagens/<habilidade>/<id>.svg. Destino: app-matematica-9ano/imagens/2027/<habilidade>/<id>.svg
// e a mesma pasta no painel. Só vão as imagens que alguma questão publicada usa. A pasta fica FORA da lista ARQUIVOS
// do sw.js: o celular baixa só as imagens dos bimestres liberados (decisão 2), usando a lista do indice.json.
// Usado pelo publicar-conteudo.mjs (grava) e pelo conferir-versoes.mjs (compara, sem gravar nada).
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, rmdirSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from './leitor.mjs';
import { caminhoImagem } from './regras-imagem.mjs';

export const DESTINO_IMAGENS = join(RAIZ, 'app-matematica-9ano', 'imagens', '2027');
export const DESTINO_IMAGENS_PAINEL = join(RAIZ, 'painel-professor-9ano', 'imagens', '2027');

// Imagens que as questões usam: { 'habilidade/id.svg': Buffer }. Imagem que falta no disco vira erro (e não entra).
export function lerImagens(questoes, pastaImagens) {
  const arquivos = {}, erros = [];
  for (const q of questoes.filter((x) => x.imagem)) {
    const caminho = caminhoImagem(pastaImagens, q);
    if (existsSync(caminho)) arquivos[`${q.habilidade}/${q.id}.svg`] = readFileSync(caminho);
    else erros.push(`${q.id}: imagem não encontrada em imagens/${q.habilidade}/${q.id}.svg`);
  }
  return { arquivos, erros };
}

// Lista das imagens de um bimestre para o indice.json (ordem alfabética, igual em toda publicação).
export const listaDoBimestre = (arquivos, questoes) => questoes.filter((q) => q.imagem).map((q) => `${q.habilidade}/${q.id}.svg`)
  .filter((r) => r in arquivos).sort();

const presentes = (destino) => (existsSync(destino)
  ? readdirSync(destino, { recursive: true }).map((r) => String(r).split('\\').join('/')).filter((r) => r.endsWith('.svg')) : []);

// O que está diferente no destino: imagens faltando ou com outro conteúdo, e imagens que sobraram. Sem gravar nada.
export function diferencasImagens(destino, arquivos) {
  const velhas = Object.keys(arquivos).filter((r) => !existsSync(join(destino, r)) || !readFileSync(join(destino, r)).equals(arquivos[r]));
  const sobrando = presentes(destino).filter((r) => !(r in arquivos));
  return { velhas, sobrando };
}

// Grava as imagens no destino e apaga as que saíram (e as pastas que ficaram vazias). Sem imagem nenhuma, não cria a pasta.
export function gravarImagens(destino, arquivos) {
  for (const r of presentes(destino).filter((x) => !(x in arquivos))) rmSync(join(destino, r));
  if (existsSync(destino)) {
    for (const d of readdirSync(destino)) if (!readdirSync(join(destino, d)).length) rmdirSync(join(destino, d));
    if (!readdirSync(destino).length) rmdirSync(destino);
  }
  for (const [r, buf] of Object.entries(arquivos)) {
    mkdirSync(join(destino, r, '..'), { recursive: true });
    writeFileSync(join(destino, r), buf);
  }
}
