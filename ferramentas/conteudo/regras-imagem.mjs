// Regras da imagem de uma questão (campo "imagem", Fase 6, plano materiais/plano-fase6-motores.md, passo 6.1a).
// Formato: "imagem": { "arquivo": "9N1.7_q051.webp", "descricao": "frase que diz o que a imagem mostra", "fonte": "gemini" }.
// O arquivo fica em conteudo-2027/imagens/<habilidade>/<id>.webp. Decisões do professor (18/12/2026):
//  - menos de 300 px de largura = FALHA (rótulos ilegíveis); acima de 800 px ou de 80 KB = só AVISO (a imagem entra assim mesmo);
//  - "na figura", "figura abaixo" etc. sem figura nem imagem = FALHA.
// problemasImagem(q) confere só o campo (entra no conferirQuestao); conferirArquivoImagem lê o arquivo e lerWebp lê o cabeçalho.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const LARGURA_MINIMA = 300;
export const LARGURA_ALVO = 800;
export const PESO_ALVO = 80 * 1024;
const DESCRICAO_MINIMA = 15;
const CAMPOS = ['arquivo', 'descricao', 'fonte'];
const RE_CITA = /\b(na|nesta|observe a|veja a|conforme a|segundo a) (figura|imagem)\b|\b(figura|imagem|gráfico) (abaixo|ao lado)\b/i;

const texto = (v) => typeof v === 'string' && v.trim() !== '';

// Chave de "enunciado repetido": duas questões só são iguais se o texto, a figura e a imagem (pela descrição) forem iguais.
export const chaveQuestao = (q) => `${q.enunciado}|${JSON.stringify(q.figura ?? null)}|${q.imagem?.descricao ?? ''}`;

// Texto que manda olhar uma figura ou imagem que a questão não tem.
export const citaFiguraSemImagem = (q) => !q.figura && !q.imagem && RE_CITA.test(String(q.enunciado ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' '));

// O campo "imagem" em si (sem olhar o arquivo). Lista de problemas, vazia = em ordem.
export function problemasImagem(q) {
  const p = [];
  if (citaFiguraSemImagem(q)) p.push('o enunciado fala de figura ou imagem, mas a questão não tem "figura" nem "imagem"');
  if (q.imagem === undefined) return p;
  const im = q.imagem;
  if (im === null || typeof im !== 'object' || Array.isArray(im)) return [...p, '"imagem" precisa ser { arquivo, descricao, fonte }'];
  if (q.figura !== undefined) p.push('"figura" e "imagem" não podem estar juntas na mesma questão');
  const estranhos = Object.keys(im).filter((k) => !CAMPOS.includes(k));
  if (estranhos.length) p.push(`imagem: campo(s) que não existem: ${estranhos.join(', ')}`);
  if (!texto(im.arquivo) || !/^[^/\\]+\.webp$/.test(im.arquivo)) p.push('imagem: "arquivo" precisa ser o nome de um arquivo .webp (sem pasta)');
  if (!texto(im.descricao) || im.descricao.trim().length < DESCRICAO_MINIMA) p.push(`imagem: "descricao" é obrigatória (uma frase com pelo menos ${DESCRICAO_MINIMA} letras)`);
  if (im.fonte !== 'gemini') p.push('imagem: "fonte" precisa ser "gemini"');
  return p;
}

// Lê o cabeçalho de um WebP (VP8, VP8L ou VP8X). Devolve { largura, altura } ou { erro }.
export function lerWebp(buf) {
  if (buf.length < 30) return { erro: 'arquivo pequeno demais para ser uma imagem WebP' };
  if (buf.toString('latin1', 0, 4) !== 'RIFF' || buf.toString('latin1', 8, 12) !== 'WEBP') return { erro: 'não é um arquivo WebP (cabeçalho errado)' };
  if (buf.readUInt32LE(4) + 8 > buf.length) return { erro: 'arquivo WebP cortado (menor do que o cabeçalho diz)' };
  const tipo = buf.toString('latin1', 12, 16);
  if (tipo === 'VP8X') return { largura: 1 + buf.readUIntLE(24, 3), altura: 1 + buf.readUIntLE(27, 3) };
  if (tipo === 'VP8L') {
    if (buf[20] !== 0x2f) return { erro: 'WebP sem perdas com cabeçalho inválido' };
    const v = buf.readUInt32LE(21);
    return { largura: 1 + (v & 0x3fff), altura: 1 + ((v >> 14) & 0x3fff) };
  }
  if (tipo === 'VP8 ') {
    if (buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a) return { erro: 'WebP com perdas com cabeçalho inválido' };
    return { largura: buf.readUInt16LE(26) & 0x3fff, altura: buf.readUInt16LE(28) & 0x3fff };
  }
  return { erro: `tipo de WebP desconhecido (${tipo})` };
}

export const caminhoImagem = (pasta, q) => join(pasta, q.habilidade, `${q.id}.webp`);

// O arquivo da imagem. pasta = conteudo-2027/imagens. Devolve { problemas, avisos }.
export function conferirArquivoImagem(q, pasta) {
  const problemas = [], avisos = [];
  if (!q.imagem || !texto(q.imagem.arquivo)) return { problemas, avisos };
  if (q.imagem.arquivo !== `${q.id}.webp`) problemas.push(`imagem: o arquivo precisa se chamar ${q.id}.webp (veio ${q.imagem.arquivo})`);
  const caminho = caminhoImagem(pasta, q);
  if (!existsSync(caminho)) return { problemas: [...problemas, `imagem: arquivo não encontrado em imagens/${q.habilidade}/${q.id}.webp`], avisos };
  const buf = readFileSync(caminho);
  const w = lerWebp(buf);
  if (w.erro) return { problemas: [...problemas, `imagem: ${w.erro}`], avisos };
  if (w.largura < LARGURA_MINIMA) problemas.push(`imagem: ${w.largura} px de largura (mínimo ${LARGURA_MINIMA}: os rótulos ficam ilegíveis)`);
  if (w.largura > LARGURA_ALVO) avisos.push(`imagem: ${w.largura} px de largura (o ideal é até ${LARGURA_ALVO}); entra assim mesmo`);
  if (buf.length > PESO_ALVO) avisos.push(`imagem: ${Math.round(buf.length / 1024)} KB (o ideal é até ${PESO_ALVO / 1024}); entra assim mesmo`);
  return { problemas, avisos };
}

// Arquivos de imagem na pasta que nenhuma questão usa (AVISO). Devolve lista de textos.
export function imagensSobrando(questoes, pasta) {
  if (!existsSync(pasta)) return [];
  const usadas = new Set(questoes.filter((q) => q.imagem).map((q) => `${q.habilidade}/${q.id}.webp`));
  return readdirSync(pasta, { recursive: true }).map((r) => String(r).split('\\').join('/'))
    .filter((r) => r.endsWith('.webp') && !usadas.has(r)).map((r) => `imagens/${r}: nenhuma questão usa este arquivo`);
}
