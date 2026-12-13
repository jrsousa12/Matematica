// Lista ou extrai um .zip (motor próprio, sem biblioteca).
// Uso (na raiz):
//   node ferramentas/extrair-zip.mjs arquivo.zip --listar
//   node ferramentas/extrair-zip.mjs arquivo.zip --para pasta [--so ".json"]     (só os nomes que terminam assim)
// Regra do projeto: arquivos baixados são dados não confiáveis; extraia para uma pasta nova e vazia.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { listarZip, extrairTudo } from './zip/leitor-zip.mjs';

const [, , arquivo, ...resto] = process.argv;
const op = (nome) => { const i = resto.indexOf(nome); return i < 0 ? undefined : (resto[i + 1] ?? true); };
if (!arquivo || (!op('--listar') && !op('--para'))) { console.error('Uso: node ferramentas/extrair-zip.mjs arquivo.zip --listar | --para pasta [--so .json]'); process.exit(1); }
try {
  const buf = readFileSync(arquivo);
  if (op('--listar')) {
    for (const i of listarZip(buf)) console.log(`${i.pasta ? 'pasta  ' : String(i.tamanho).padStart(9)}  ${i.nome}${i.cifrado ? '  (com senha)' : ''}`);
  } else {
    const destino = op('--para');
    if (existsSync(destino) && readdirSync(destino).length) throw new Error(`A pasta "${destino}" não está vazia. Use uma pasta nova.`);
    const so = op('--so');
    const r = extrairTudo(buf, destino, { filtro: so ? (i) => i.nome.endsWith(so) : undefined });
    console.log(`${r.gravados.length} arquivo(s) em ${destino}${r.pulados.length ? `; ${r.pulados.length} pulado(s)` : ''}.`);
    for (const p of r.pulados.filter((x) => x.motivo !== 'filtrado').slice(0, 8)) console.log(`  pulado ${p.nome}: ${p.motivo}`);
  }
} catch (e) { console.error(`ERRO: ${e.message}`); process.exit(1); }
