// Monta previa.html com os desenhos dentro da página. Uso: node montar.mjs (nesta pasta)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const aqui = new URL('./', import.meta.url);
const uri = (u) => `data:image/svg+xml;base64,${readFileSync(u).toString('base64')}`;
const dados = {};
const junta = (pasta, prefixo = '', so = () => true) => readdirSync(pasta).filter((f) => f.endsWith('.svg') && so(f))
  .forEach((f) => { dados[prefixo + f.slice(0, -4)] = uri(new URL(f, pasta)); });
const corrigidos = readdirSync(new URL('corrigido/', aqui));
junta(new URL('enviado/', aqui));
junta(new URL('enviado/', aqui), 'e-', (f) => corrigidos.includes(f));
junta(new URL('corrigido/', aqui));
junta(new URL('antes/', aqui), 'v-');
const css = readFileSync(new URL('selos.css', aqui), 'utf8').replace(/url\("\.\.\/icons\/selos\/([^"]+)\.svg"\)/g, (_, n) => `url("${dados[n]}")`);
writeFileSync(new URL('previa.html', aqui), readFileSync(new URL('previa.molde.html', aqui), 'utf8')
  .replace('/*CSS*/', () => css).replace('/*DADOS*/', () => JSON.stringify(dados)));
