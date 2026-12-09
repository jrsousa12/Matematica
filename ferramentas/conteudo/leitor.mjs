// Leitor único do conteúdo 2027 (pasta conteudo-2027/). Todos os conferidores leem o formato novo por aqui.
// Uso: import { lerConteudo } from './conteudo/leitor.mjs'; const c = lerConteudo();  (ou lerConteudo('outra/pasta'))
// Devolve { indice, matriz, questoes, licoes, erros }: cada questão e lição ganha "arquivo" (de onde veio);
// "erros" lista problemas de leitura (JSON quebrado, arquivo fora do lugar), que o conferidor mostra como FALHA.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PASTA = join(RAIZ, 'conteudo-2027');
const MATRIZ = join(RAIZ, 'materiais', 'habilidades.json');

function lerJson(caminho, erros) {
  try {
    return JSON.parse(readFileSync(caminho, 'utf8'));
  } catch (e) {
    erros.push(`${caminho.slice(RAIZ.length + 1)}: não foi possível ler (${e.message})`);
    return null;
  }
}

// Lê uma subpasta (questoes/ ou licoes/): um arquivo por habilidade, com o código no nome (9N1.5.json).
function lerPorHabilidade(pasta, sub, erros, formato) {
  const dir = join(pasta, sub);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json')).sort().flatMap((f) => {
    const dados = lerJson(join(dir, f), erros);
    if (dados === null) return [];
    const itens = formato === 'lista' ? dados : [dados];
    if (formato === 'lista' && !Array.isArray(dados)) { erros.push(`${sub}/${f}: precisa ser uma lista [ ... ] de questões`); return []; }
    return itens.map((item) => ({ ...item, arquivo: `${sub}/${f}`, habilidadeDoArquivo: f.replace(/\.json$/, '') }));
  });
}

export function lerConteudo(pasta = PASTA) {
  const erros = [];
  const indice = existsSync(join(pasta, 'indice.json')) ? lerJson(join(pasta, 'indice.json'), erros) : null;
  if (!indice) erros.push('indice.json: não encontrado ou ilegível');
  const matriz = lerJson(MATRIZ, erros)?.habilidades ?? [];
  return {
    indice: indice ?? { habilidades: [] },
    matriz,
    questoes: lerPorHabilidade(pasta, 'questoes', erros, 'lista'),
    licoes: lerPorHabilidade(pasta, 'licoes', erros, 'objeto'),
    erros,
  };
}
