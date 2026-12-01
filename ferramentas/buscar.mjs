// Motor: buscador de linhas. Mostra só o trecho pedido de um arquivo grande (economiza leitura).
// Uso (na raiz do repositório):
//   node ferramentas/buscar.mjs <arquivo> <padrão> [--contexto N] [--max N]   linhas que casam com o padrão
//   node ferramentas/buscar.mjs <arquivo> --linhas A-B                        intervalo de linhas
//   node ferramentas/buscar.mjs dados --id b01_q01                            item de conteúdo pelo id (ou bloco_id)
//   node ferramentas/buscar.mjs <arquivo> --resumo                            tamanho e quantidade de linhas
// "dados" = todos os JSON de app-matematica-9ano/js/data. O padrão é expressão regular, sem diferenciar maiúsculas.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PASTA_DADOS = join(RAIZ, 'app-matematica-9ano', 'js', 'data');
const LARGURA = 200; // linhas mais longas são cortadas (JSON de conteúdo tem linhas enormes)

const corta = (s) => (s.length > LARGURA ? `${s.slice(0, LARGURA)}… (+${s.length - LARGURA})` : s);

export function buscarPadrao(linhas, padrao, contexto = 0, max = 40) {
  const re = new RegExp(padrao, 'i');
  const achadas = [];
  linhas.forEach((l, i) => { if (re.test(l)) achadas.push(i); });
  const mostrar = new Set();
  for (const i of achadas.slice(0, max)) {
    for (let k = Math.max(0, i - contexto); k <= Math.min(linhas.length - 1, i + contexto); k += 1) mostrar.add(k);
  }
  const saida = [...mostrar].sort((a, b) => a - b).map((i) => `${i + 1}: ${corta(linhas[i])}`);
  return { total: achadas.length, saida };
}

export function intervalo(linhas, texto) {
  const [a, b = a] = texto.split('-').map(Number);
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a) throw new Error(`Intervalo inválido: ${texto} (use A-B)`);
  const fim = Math.min(b, linhas.length);
  return linhas.slice(a - 1, fim).map((l, i) => `${a + i}: ${corta(l)}`);
}

export function buscarId(itens, id) {
  const chave = String(id);
  return itens.filter((x) => x && (String(x.id) === chave || String(x.bloco_id) === chave));
}

function arquivosDe(alvo) {
  if (alvo === 'dados') return readdirSync(PASTA_DADOS).filter((f) => f.endsWith('.json')).map((f) => join(PASTA_DADOS, f));
  const caminho = existsSync(alvo) ? alvo : join(RAIZ, alvo);
  if (!existsSync(caminho)) throw new Error(`Arquivo não encontrado: ${alvo}`);
  return [caminho];
}

function opcao(args, nome) {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

function principal(args) {
  const [alvo, ...resto] = args;
  if (!alvo) throw new Error('Uso: node ferramentas/buscar.mjs <arquivo|dados> <padrão> | --linhas A-B | --id X | --resumo');
  const arquivos = arquivosDe(alvo);
  const rotulo = (f) => (arquivos.length > 1 ? `[${f.split('/').pop()}] ` : '');
  if (resto.includes('--id')) {
    const id = opcao(resto, '--id');
    let n = 0;
    for (const f of arquivos) {
      const dados = JSON.parse(readFileSync(f, 'utf8'));
      for (const item of buscarId(Array.isArray(dados) ? dados : [dados], id)) {
        console.log(`${rotulo(f)}${JSON.stringify(item, null, 1)}`);
        n += 1;
      }
    }
    if (!n) console.log(`Nenhum item com id ou bloco_id "${id}".`);
    return;
  }
  for (const f of arquivos) {
    const texto = readFileSync(f, 'utf8');
    const linhas = texto.split('\n');
    if (resto.includes('--resumo')) {
      console.log(`${rotulo(f)}${linhas.length} linhas, ${texto.length} caracteres`);
    } else if (resto.includes('--linhas')) {
      intervalo(linhas, opcao(resto, '--linhas')).forEach((l) => console.log(`${rotulo(f)}${l}`));
    } else {
      const padrao = resto.find((a, i) => !a.startsWith('--') && !['--contexto', '--max'].includes(resto[i - 1]));
      if (!padrao) throw new Error('Faltou o padrão de busca.');
      const max = Number(opcao(resto, '--max') ?? 40);
      const { total, saida } = buscarPadrao(linhas, padrao, Number(opcao(resto, '--contexto') ?? 0), max);
      saida.forEach((l) => console.log(`${rotulo(f)}${l}`));
      if (total > max) console.log(`${rotulo(f)}... ${total} linhas casam; mostradas ${max}. Use --max ou um padrão mais específico.`);
      else if (!total) console.log(`${rotulo(f)}Nenhuma linha casa com "${padrao}".`);
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { principal(process.argv.slice(2)); } catch (e) { console.error(`ERRO: ${e.message}`); process.exit(1); }
}
