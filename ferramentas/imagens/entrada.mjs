// Lê o que o professor traz do Gemini: um .json solto, um .zip (JSON + imagens) ou uma pasta com o mesmo conteúdo.
// Devolve { texto, arquivos: Map<código, { nome, buf }>, avisos[] } ou { erro }. O nome da imagem sem a extensão é o código da questão.
// O zip passa pelo nosso leitor (leitor-zip.mjs), que recusa caminho que foge da pasta, senha, zip bomba e arquivo corrompido.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { listarZip, lerItem, LIMITE_TOTAL } from '../zip/leitor-zip.mjs';

const EXTENSOES_IMAGEM = ['.svg', '.webp', '.png', '.jpg', '.jpeg', '.gif', '.bmp'];
const ignorado = (nome) => /(^|[\\/])(__MACOSX|\.[^\\/]*)([\\/]|$)/.test(nome);

// Escolhe o JSON e as imagens de uma lista [{ nome, ler() }].
function separar(entradas) {
  const uteis = entradas.filter((e) => !ignorado(e.nome));
  const jsons = uteis.filter((e) => extname(e.nome).toLowerCase() === '.json');
  if (jsons.length !== 1) return { erro: jsons.length ? `há mais de um JSON (${jsons.map((j) => j.nome).join(', ')}); deixe só o das questões` : 'não achei o arquivo .json das questões' };
  const arquivos = new Map(), avisos = [];
  for (const e of uteis.filter((x) => EXTENSOES_IMAGEM.includes(extname(x.nome).toLowerCase()))) {
    const codigo = basename(e.nome, extname(e.nome));
    if (arquivos.has(codigo)) avisos.push(`duas imagens com o código ${codigo} (${arquivos.get(codigo).nome} e ${basename(e.nome)}): usei a primeira`);
    else arquivos.set(codigo, { nome: basename(e.nome), ler: e.ler });
  }
  return { texto: jsons[0].ler().toString('utf8'), arquivos, avisos };
}

function daPasta(pasta) {
  const todos = readdirSync(pasta, { recursive: true }).map(String).filter((r) => statSync(join(pasta, r)).isFile());
  return todos.map((r) => ({ nome: r, ler: () => readFileSync(join(pasta, r)) }));
}

function doZip(buf) {
  const itens = listarZip(buf).filter((i) => !i.pasta);
  const soma = itens.reduce((t, i) => t + i.tamanho, 0);
  if (soma > LIMITE_TOTAL) throw new Error(`Zip descompactado teria ${(soma / 1048576).toFixed(0)} MB (limite ${LIMITE_TOTAL / 1048576} MB).`);
  return itens.map((i) => ({ nome: i.nome, ler: () => lerItem(buf, i) }));
}

export function lerEntrada(caminho) {
  try {
    if (statSync(caminho).isDirectory()) return lerArquivos(separar(daPasta(caminho)));
    if (extname(caminho).toLowerCase() === '.zip') return lerArquivos(separar(doZip(readFileSync(caminho))));
    return { texto: readFileSync(caminho, 'utf8'), arquivos: new Map(), avisos: [] };
  } catch (e) { return { erro: e.message }; }
}

// Lê o conteúdo de cada imagem agora (dentro do try do chamador, que pega zip corrompido).
function lerArquivos(r) {
  if (r.erro) return r;
  return { ...r, arquivos: new Map([...r.arquivos].map(([cod, a]) => [cod, { nome: a.nome, buf: a.ler() }])) };
}
