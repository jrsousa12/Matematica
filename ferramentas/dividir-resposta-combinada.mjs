// Separa a resposta do pedido combinado por habilidade, para o receber-lote conferir cada uma.
// Uso (na raiz): node ferramentas/dividir-resposta-combinada.mjs resposta.zip|resposta.json|pasta
// Grava materiais/pedidos-gemini/combinado/resposta/<habilidade>/ (resposta.json e as imagens daquela habilidade)
// e mostra o comando receber-lote de cada uma. Nada entra no banco aqui: só separa.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { RAIZ } from './conteudo/leitor.mjs';
import { lerEntrada } from './imagens/entrada.mjs';
import { extrairLista } from './ia/receber.mjs';
import { dividirPorHabilidade } from './ia/combinado.mjs';

const arq = process.argv[2];
if (!arq || arq.startsWith('--')) { console.log('Uso: node ferramentas/dividir-resposta-combinada.mjs resposta.zip|resposta.json|pasta'); process.exit(1); }
if (!existsSync(arq)) { console.log(`Arquivo não encontrado: ${arq}`); process.exit(1); }
const entrada = lerEntrada(arq);
if (entrada.erro) { console.log(`FALHA ${arq}: ${entrada.erro}.`); process.exit(1); }
const extraido = extrairLista(entrada.texto);
if (extraido.erro) { console.log(`FALHA ${extraido.erro}. Peça ao Gemini para responder só com o JSON.`); process.exit(1); }

const { porHabilidade, semCodigo } = dividirPorHabilidade(extraido.lista, entrada.arquivos);
const raiz = join(RAIZ, 'materiais', 'pedidos-gemini', 'combinado', 'resposta');
for (const aviso of [...extraido.avisos, ...entrada.avisos]) console.log(`AVISO: ${aviso}`);
if (semCodigo.length) console.log(`AVISO: ${semCodigo.length} questão(ões) sem "codigo": não dá para separar (vão para a ficha do professor pelo receber-lote de cada parte, se couberem).`);

for (const [habilidade, parte] of porHabilidade) {
  const pasta = join(raiz, habilidade);
  mkdirSync(pasta, { recursive: true });
  writeFileSync(join(pasta, 'resposta.json'), JSON.stringify(parte.lista, null, 2) + '\n');
  for (const [cod, a] of parte.arquivos) writeFileSync(join(pasta, `${cod}${extname(a.nome)}`), a.buf);
  const tabela = join(RAIZ, 'materiais', 'pedidos-gemini', 'combinado', `${habilidade}.codigos.json`);
  console.log(`${habilidade}: ${parte.lista.length} questões, ${parte.arquivos.size} imagens -> node ferramentas/receber-lote.mjs ${pasta} --habilidade ${habilidade} --codigos ${tabela} --lote combinado-${habilidade}`);
}
