// Liga as imagens do Gemini às questões do lote (plano materiais/plano-fase6-motores.md, passo 6.1b).
// A imagem de cada questão tem o nome do código dela (9N1.7-L1-07.webp). Regras (decisões do professor, 18/12/2026):
//  - imagem pedida e que falta, que não é WebP de verdade, corrompida ou com menos de 300 px de largura = a questão é RECUSADA;
//  - acima de 800 px ou 80 KB: o motor tenta reduzir (800 px, qualidade 80%); se continuar acima, entra assim mesmo, com AVISO;
//  - imagem que nenhuma questão usa = AVISO.
// ligarImagens e finalizarImagens não gravam nada; gravarImagens grava em conteudo-2027/rascunho/imagens/<lote>/<id>.webp.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { lerWebp, LARGURA_MINIMA, LARGURA_ALVO, PESO_ALVO } from '../conteudo/regras-imagem.mjs';
import { reduzirWebps } from './reduzir.mjs';

const acima = (largura, bytes) => largura > LARGURA_ALVO || bytes > PESO_ALVO;
const medidas = (buf) => ({ ...lerWebp(buf), kb: Math.round(buf.length / 1024) });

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
    const novo = { ...it, imagem: { ...im, arquivo: `${cod}.webp`, fonte: 'gemini' } };
    const a = arquivos.get(cod);
    if (!a) { nota(problemas, pos, `imagem pedida, mas o arquivo ${cod}.webp não veio no zip`); return novo; }
    usados.add(cod);
    if (!a.nome.toLowerCase().endsWith('.webp')) { nota(problemas, pos, `imagem ${a.nome}: precisa ser WebP (veio ${a.nome.split('.').pop()})`); return novo; }
    const w = lerWebp(a.buf);
    if (w.erro) nota(problemas, pos, `imagem ${a.nome}: ${w.erro}`);
    else if (w.largura < LARGURA_MINIMA) nota(problemas, pos, `imagem ${a.nome}: ${w.largura} px de largura (mínimo ${LARGURA_MINIMA}: os rótulos ficam ilegíveis)`);
    else imagens.set(pos, a.buf);
    return novo;
  });
  const avisosLote = [...arquivos].filter(([cod]) => !usados.has(cod)).map(([, a]) => `imagem ${a.nome}: nenhuma questão usa este arquivo`);
  return { itens: novos, problemas, avisos, avisosLote, imagens };
}

// Reduz as imagens acima do ideal. reduzir(lista de Buffer) -> lista de Buffer (padrão: o Chromium; os testes trocam por um falso).
// Devolve { imagens Map<pos, Buffer> (já reduzidas), info Map<pos, { largura, altura, kb, reduzida }>, avisos {pos:[]} }.
export async function finalizarImagens(imagens, reduzir = reduzirWebps) {
  const info = new Map(), avisos = {}, final = new Map(imagens);
  const nota = (pos, texto) => { (avisos[pos] ??= []).push(texto); };
  const grandes = [...imagens].filter(([, buf]) => { const m = medidas(buf); return acima(m.largura, buf.length); });
  const novas = await reduzir(grandes.map(([, buf]) => buf));
  grandes.forEach(([pos, buf], k) => { if (lerWebp(novas[k]).largura >= LARGURA_MINIMA && novas[k].length <= buf.length) final.set(pos, novas[k]); });
  for (const [pos, buf] of final) {
    const antes = medidas(imagens.get(pos)), depois = medidas(buf), reduzida = buf !== imagens.get(pos);
    info.set(pos, { largura: depois.largura, altura: depois.altura, kb: depois.kb, reduzida });
    if (reduzida) nota(pos, `imagem reduzida de ${antes.largura} px e ${antes.kb} KB para ${depois.largura} px e ${depois.kb} KB`);
    if (acima(depois.largura, buf.length)) nota(pos, `imagem com ${depois.largura} px e ${depois.kb} KB, acima do ideal (${LARGURA_ALVO} px, ${PESO_ALVO / 1024} KB); entra assim mesmo`);
  }
  return { imagens: final, info, avisos };
}

// Grava as imagens das questões aceitas em <pasta>/<id>.webp (apaga o que havia da vez anterior) e o resumo <pasta>/imagens.json.
// aceitas: questões aceitas; posAceitas: posição (1, 2...) de cada uma na resposta do Gemini; imagens e info: por posição.
export function gravarImagens(pasta, aceitas, posAceitas, imagens, info) {
  rmSync(pasta, { recursive: true, force: true });
  const resumo = {};
  aceitas.forEach((q, i) => {
    if (!q.imagem) return;
    mkdirSync(pasta, { recursive: true });
    q.imagem.arquivo = `${q.id}.webp`;
    writeFileSync(join(pasta, q.imagem.arquivo), imagens.get(posAceitas[i]));
    resumo[q.id] = info.get(posAceitas[i]);
  });
  if (Object.keys(resumo).length) writeFileSync(join(pasta, 'imagens.json'), JSON.stringify(resumo, null, 2) + '\n');
  return resumo;
}
