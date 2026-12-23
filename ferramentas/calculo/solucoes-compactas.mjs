// Lê os arquivos de respostas/ (uma linha por habilidade: "9A1.1 001C 002=6") no formato do conferidor:
// letra vira LIDAS, "=valor" vira SOLUCOES. Mudou a questão, refaça a resposta no .txt.
import { readFileSync, readdirSync } from 'node:fs';

export function lerRespostas(texto) {
  const solucoes = {}, lidas = {};
  for (const linha of texto.split('\n')) {
    if (!linha.trim() || linha.startsWith('#')) continue;
    const [habilidade, ...itens] = linha.trim().split(/\s+/);
    for (const item of itens) {
      const m = item.match(/^(\d{3})(?:([A-D])|=(-?[\d.,]+(?:\/\d+)?))$/);
      if (!m) throw new Error(`resposta ilegível em ${habilidade}: ${item}`);
      const id = `${habilidade}_q${m[1]}`;
      if (solucoes[id] || lidas[id]) throw new Error(`resposta repetida: ${id}`);
      if (m[2]) lidas[id] = m[2]; else solucoes[id] = m[3].replace('.', ',');
    }
  }
  return { solucoes, lidas };
}

const PASTA = new URL('./respostas/', import.meta.url);
export const { solucoes: SOLUCOES_COMPACTAS, lidas: LIDAS_COMPACTAS } = lerRespostas(
  readdirSync(PASTA).filter((f) => f.endsWith('.txt')).sort()
    .map((f) => readFileSync(new URL(f, PASTA), 'utf8')).join('\n'));
