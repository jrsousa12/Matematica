// Leitor de .zip sem biblioteca: lista e extrai arquivos (métodos "sem compressão" e "deflate", os dois que todo zip usa).
// Funções puras sobre Buffer, exceto extrairTudo (grava em disco). Defesas: caminho que sai da pasta (zip slip), zip com
// pasta de nome absoluto, tamanho total e número de arquivos acima do limite (zip bomba) e CRC conferido.
// Não lê zip com senha, zip64 nem várias partes: avisa com erro claro.
import { inflateRawSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve, sep, posix } from 'node:path';
import { crc32 } from '../kahoot/kahoot.mjs';

export const LIMITE_TOTAL = 200 * 1024 * 1024; // 200 MB descompactados
export const LIMITE_ARQUIVOS = 5000;

// Devolve [{ nome, pasta, tamanho, comprimido, metodo, crc, deslocamento }] lendo o diretório central.
export function listarZip(buf) {
  let fim = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65535); i--) if (buf.readUInt32LE(i) === 0x06054b50) { fim = i; break; }
  if (fim < 0) throw new Error('Não é um arquivo .zip (fim do diretório não encontrado).');
  const total = buf.readUInt16LE(fim + 10);
  let pos = buf.readUInt32LE(fim + 16);
  if (total === 0xffff || pos === 0xffffffff) throw new Error('Zip64 não é suportado.');
  if (total > LIMITE_ARQUIVOS) throw new Error(`Zip com ${total} arquivos (limite ${LIMITE_ARQUIVOS}).`);
  const itens = [];
  for (let i = 0; i < total; i++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) throw new Error('Diretório do zip danificado.');
    const flags = buf.readUInt16LE(pos + 8);
    const nomeLen = buf.readUInt16LE(pos + 28); const extraLen = buf.readUInt16LE(pos + 30); const comLen = buf.readUInt16LE(pos + 32);
    const nome = buf.toString(flags & 0x800 ? 'utf8' : 'latin1', pos + 46, pos + 46 + nomeLen);
    itens.push({ nome, pasta: nome.endsWith('/'), cifrado: Boolean(flags & 1), metodo: buf.readUInt16LE(pos + 10), crc: buf.readUInt32LE(pos + 16),
      comprimido: buf.readUInt32LE(pos + 20), tamanho: buf.readUInt32LE(pos + 24), deslocamento: buf.readUInt32LE(pos + 42) });
    pos += 46 + nomeLen + extraLen + comLen;
  }
  return itens;
}

// Conteúdo de um item (Buffer), conferindo o CRC.
export function lerItem(buf, item) {
  if (item.cifrado) throw new Error(`"${item.nome}" tem senha (não suportado).`);
  const p = item.deslocamento;
  if (buf.readUInt32LE(p) !== 0x04034b50) throw new Error(`Cabeçalho de "${item.nome}" danificado.`);
  const ini = p + 30 + buf.readUInt16LE(p + 26) + buf.readUInt16LE(p + 28);
  const dados = buf.subarray(ini, ini + item.comprimido);
  let saida;
  if (item.metodo === 0) saida = Buffer.from(dados);
  else if (item.metodo === 8) saida = inflateRawSync(dados, { maxOutputLength: Math.max(item.tamanho, 1) });
  else throw new Error(`Método de compressão ${item.metodo} de "${item.nome}" não suportado.`);
  if (saida.length !== item.tamanho || crc32(saida) !== item.crc) throw new Error(`"${item.nome}" está corrompido (tamanho ou CRC não confere).`);
  return saida;
}

// Caminho seguro dentro de `destino`; devolve null para nomes que fogem da pasta.
export function caminhoSeguro(destino, nome) {
  const limpo = nome.replace(/\\/g, '/');
  if (limpo.startsWith('/') || /^[A-Za-z]:/.test(limpo) || posix.normalize(limpo).split('/').includes('..')) return null;
  const raiz = resolve(destino);
  const alvo = resolve(raiz, limpo);
  return alvo.startsWith(raiz + sep) ? alvo : null;
}

// Extrai tudo para `destino`. Devolve { gravados: [nomes], pulados: [{ nome, motivo }] }.
export function extrairTudo(buf, destino, { filtro = () => true } = {}) {
  const itens = listarZip(buf);
  const soma = itens.reduce((t, i) => t + i.tamanho, 0);
  if (soma > LIMITE_TOTAL) throw new Error(`Zip descompactado teria ${(soma / 1048576).toFixed(0)} MB (limite ${LIMITE_TOTAL / 1048576} MB).`);
  const gravados = []; const pulados = [];
  for (const item of itens) {
    if (item.pasta) continue;
    const alvo = caminhoSeguro(destino, item.nome);
    if (!alvo) { pulados.push({ nome: item.nome, motivo: 'caminho fora da pasta de destino' }); continue; }
    if (!filtro(item)) { pulados.push({ nome: item.nome, motivo: 'filtrado' }); continue; }
    mkdirSync(dirname(alvo), { recursive: true });
    writeFileSync(alvo, lerItem(buf, item));
    gravados.push(item.nome);
  }
  return { gravados, pulados };
}

