// Regras da imagem de uma questão (campo "imagem", Fase 6, plano materiais/plano-fase6-motores.md, passo 6.1a; só SVG desde 18/12/2026).
// Formato: "imagem": { "arquivo": "9N1.7_q051.svg", "descricao": "frase que diz o que a imagem mostra", "fonte": "gemini" }.
// O arquivo fica em conteudo-2027/imagens/<habilidade>/<id>.svg. SVG é texto: escala sem perder nitidez e não precisa de redução.
// Decisões do professor (18/12/2026): o Gemini só entrega SVG; SVG pesado (acima de 80 KB, sinal de imagem colada dentro) entra assim mesmo, só com AVISO;
// "na figura", "figura abaixo" etc. sem figura nem imagem = FALHA. Por vir de fora, o SVG só pode ser desenho (lerSvg).
// problemasImagem(q) confere só o campo (entra no conferirQuestao); conferirArquivoImagem lê o arquivo e lerSvg confere o SVG.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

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
  if (!texto(im.arquivo) || !/^[^/\\]+\.svg$/.test(im.arquivo)) p.push('imagem: "arquivo" precisa ser o nome de um arquivo .svg (sem pasta)');
  if (!texto(im.descricao) || im.descricao.trim().length < DESCRICAO_MINIMA) p.push(`imagem: "descricao" é obrigatória (uma frase com pelo menos ${DESCRICAO_MINIMA} letras)`);
  if (im.fonte !== 'gemini') p.push('imagem: "fonte" precisa ser "gemini"');
  return p;
}

// Perigos de um SVG que veio de fora: o que executa código ou busca coisa na internet. [expressão, nome].
const PERIGOS_SVG = [[/<script\b/i, '<script>'], [/<foreignObject\b/i, '<foreignObject>'], [/<(iframe|embed|object|audio|video)\b/i, 'elemento de mídia ou página'],
  [/<[^>]*\son[a-z]+\s*=/i, 'atributo de evento (onclick e parecidos)'], [/javascript:/i, 'javascript:'], [/<!ENTITY|<!DOCTYPE[^>]*\[/i, 'declaração de entidade'],
  [/@import/i, '@import'], [/\bhref\s*=\s*["'](?!#)/i, 'link para fora do arquivo'], [/url\(\s*["']?(?!#)/i, 'url() para fora do arquivo'],
  [/<image\b/i, 'imagem colada dentro (<image>)']];

// Lê um SVG: confere que é só desenho e pega o tamanho do viewBox. Devolve { largura, altura } (do viewBox) ou { erro }.
export function lerSvg(buf) {
  const t = buf.toString('utf8').replace(/^\uFEFF/, '');
  if (!/^\s*(<\?xml[^>]*\?>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(t)) return { erro: 'não é um arquivo SVG (não começa com <svg>)' };
  if (!/<\/svg>\s*$/i.test(t)) return { erro: 'SVG cortado (falta </svg> no fim)' };
  const perigo = PERIGOS_SVG.find(([re]) => re.test(t));
  if (perigo) return { erro: `SVG com ${perigo[1]} (não é permitido)` };
  const vb = /viewBox\s*=\s*["']\s*[-\d.]+[ ,]+[-\d.]+[ ,]+([\d.]+)[ ,]+([\d.]+)\s*["']/i.exec(/<svg\b[^>]*>/i.exec(t)[0]);
  if (!vb || !(Number(vb[1]) > 0) || !(Number(vb[2]) > 0)) return { erro: 'SVG sem viewBox válido (precisa de viewBox="0 0 largura altura")' };
  return { largura: Math.round(Number(vb[1])), altura: Math.round(Number(vb[2])) };
}

export const caminhoImagem = (pasta, q) => join(pasta, q.habilidade, `${q.id}.svg`);

// O arquivo da imagem. pasta = conteudo-2027/imagens. Devolve { problemas, avisos }.
export function conferirArquivoImagem(q, pasta) {
  const problemas = [], avisos = [];
  if (!q.imagem || !texto(q.imagem.arquivo)) return { problemas, avisos };
  if (q.imagem.arquivo !== `${q.id}.svg`) problemas.push(`imagem: o arquivo precisa se chamar ${q.id}.svg (veio ${q.imagem.arquivo})`);
  const caminho = caminhoImagem(pasta, q);
  if (!existsSync(caminho)) return { problemas: [...problemas, `imagem: arquivo não encontrado em imagens/${q.habilidade}/${q.id}.svg`], avisos };
  const buf = readFileSync(caminho);
  const s = lerSvg(buf);
  if (s.erro) return { problemas: [...problemas, `imagem: ${s.erro}`], avisos };
  if (buf.length > PESO_ALVO) avisos.push(`imagem: ${Math.round(buf.length / 1024)} KB (o ideal é até ${PESO_ALVO / 1024}); entra assim mesmo`);
  return { problemas, avisos };
}

// Arquivos de imagem na pasta que nenhuma questão usa (AVISO). Devolve lista de textos.
export function imagensSobrando(questoes, pasta) {
  if (!existsSync(pasta)) return [];
  const usadas = new Set(questoes.filter((q) => q.imagem).map((q) => `${q.habilidade}/${q.id}.svg`));
  return readdirSync(pasta, { recursive: true }).map((r) => String(r).split('\\').join('/'))
    .filter((r) => r.endsWith('.svg') && !usadas.has(r)).map((r) => `imagens/${r}: nenhuma questão usa este arquivo`);
}
