// Liga as imagens SVG do Gemini às questões do lote (plano materiais/plano-fase6-motores.md, passo 6.1b; só SVG desde 18/12/2026).
// A imagem de cada questão tem o nome do código dela (9N1.7-L1-07.svg). Regras:
//  - imagem pedida que falta, que não é SVG ou que não passa no lerSvg (cortado, sem viewBox, com script, link externo...) = a questão é RECUSADA;
//  - SVG acima de 80 KB entra assim mesmo, com AVISO (decisão B do professor);
//  - imagem que nenhuma questão usa = AVISO.
// ligarImagens e medirImagens não gravam nada; gravarImagens grava em conteudo-2027/rascunho/imagens/<lote>/<id>.svg.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { lerSvg, PESO_ALVO } from '../conteudo/regras-imagem.mjs';

// itens: lista crua do Gemini. arquivos: Map<código, { nome, buf }>.
// Devolve { itens (cópia com o campo "imagem" completo), problemas {pos:[]}, avisos {pos:[]}, avisosLote[], imagens Map<pos, Buffer> }.
export function ligarImagens(itens, arquivos) {
  const problemas = {}, avisos = {}, imagens = new Map(), usados = new Set();
  const nota = (onde, pos, texto) => { (onde[pos] ??= []).push(texto); };
  const novos = itens.map((it, i) => {
    const pos = i + 1, cod = it?.codigo, im = it?.imagem;
    if (it === null || typeof it !== 'object') return it;
    if (im === undefined) {
      if (cod && arquivos.has(cod)) { usados.add(cod); nota(avisos, pos, `veio a imagem ${arquivos.get(cod).nome}, mas a questão não tem o campo "imagem": imagem ignorada`); }
      return it;
    }
    if (im === null || typeof im !== 'object' || Array.isArray(im)) return it;   // o conferidor da questão reclama do formato
    if (!cod) { nota(problemas, pos, 'tem "imagem" mas não tem "codigo": não dá para ligar o arquivo à questão'); return it; }
    const novo = { ...it, imagem: { ...im, arquivo: `${cod}.svg`, fonte: 'gemini' } };
    const a = arquivos.get(cod);
    if (!a) { nota(problemas, pos, `imagem pedida, mas o arquivo ${cod}.svg não veio no zip`); return novo; }
    usados.add(cod);
    if (!a.nome.toLowerCase().endsWith('.svg')) { nota(problemas, pos, `imagem ${a.nome}: precisa ser SVG (veio ${a.nome.split('.').pop()})`); return novo; }
    const v = lerSvg(a.buf);
    if (v.erro) nota(problemas, pos, `imagem ${a.nome}: ${v.erro}`);
    else imagens.set(pos, a.buf);
    return novo;
  });
  const avisosLote = [...arquivos].filter(([cod]) => !usados.has(cod)).map(([, a]) => `imagem ${a.nome}: nenhuma questão usa este arquivo`);
  return { itens: novos, problemas, avisos, avisosLote, imagens };
}

// Resumo e avisos das imagens aceitas. Devolve { info Map<pos, { largura, altura, kb }> (largura e altura do viewBox), avisos {pos:[]} }.
export function medirImagens(imagens) {
  const info = new Map(), avisos = {};
  for (const [pos, buf] of imagens) {
    const { largura, altura } = lerSvg(buf), kb = Math.round(buf.length / 1024);
    info.set(pos, { largura, altura, kb });
    if (buf.length > PESO_ALVO) avisos[pos] = [`imagem com ${kb} KB, acima do ideal (${PESO_ALVO / 1024} KB); entra assim mesmo`];
  }
  return { info, avisos };
}

// Grava as imagens das questões aceitas em <pasta>/<id>.svg (apaga o que havia da vez anterior) e o resumo <pasta>/imagens.json.
// aceitas: questões aceitas; posAceitas: posição (1, 2...) de cada uma na resposta do Gemini; imagens e info: por posição.
export function gravarImagens(pasta, aceitas, posAceitas, imagens, info) {
  rmSync(pasta, { recursive: true, force: true });
  const resumo = {};
  aceitas.forEach((q, i) => {
    if (!q.imagem) return;
    mkdirSync(pasta, { recursive: true });
    q.imagem.arquivo = `${q.id}.svg`;
    writeFileSync(join(pasta, q.imagem.arquivo), imagens.get(posAceitas[i]));
    resumo[q.id] = info.get(posAceitas[i]);
  });
  if (Object.keys(resumo).length) writeFileSync(join(pasta, 'imagens.json'), JSON.stringify(resumo, null, 2) + '\n');
  return resumo;
}
