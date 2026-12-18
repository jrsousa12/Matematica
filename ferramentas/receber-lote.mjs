// Recebe a resposta do Gemini (ou outra IA): confere cada questão e grava o rascunho e a ficha para o professor revisar.
// Uso (na raiz): node ferramentas/receber-lote.mjs resposta.json|resposta.zip|pasta --habilidade 9N1.11 [--lote nome] [--codigos tabela.json]
// O .zip (ou a pasta) traz o JSON e as imagens, cada imagem com o código da questão (9N1.7-L1-07.webp); o .json solto não tem imagens.
// Grava: conteudo-2027/rascunho/<lote>.json (questões aceitas; o app e o painel NÃO leem esta pasta), as imagens em
// conteudo-2027/rascunho/imagens/<lote>/ e materiais/lotes/<lote>.md (ficha). Nada entra no app até o professor aprovar (aprovar-lote.mjs).
// A tabela de códigos do pedido (gerar-pedido-ia.mjs) é lida de materiais/pedidos-gemini/<habilidade>.codigos.json, se existir.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';
import { extrairLista } from './ia/receber.mjs';
import { conferirCodigos } from './ia/codigos.mjs';
import { lerEntrada } from './imagens/entrada.mjs';
import { ligarImagens, finalizarImagens } from './imagens/receber-imagens.mjs';
import { registrarLote, dataLocal } from './lote/gravar.mjs';

const arq = process.argv[2];
const arg = (nome) => { const i = process.argv.indexOf(`--${nome}`); return i > 0 ? process.argv[i + 1] : undefined; };
const habilidade = arg('habilidade');
if (!arq || arq.startsWith('--') || !habilidade) {
  console.log('Uso: node ferramentas/receber-lote.mjs resposta.json|resposta.zip|pasta --habilidade 9N1.11 [--lote nome] [--codigos tabela.json]');
  process.exit(1);
}
if (!lerConteudo().matriz.some((h) => h.codigo === habilidade)) { console.log(`Habilidade ${habilidade} não existe na matriz.`); process.exit(1); }
if (!existsSync(arq)) { console.log(`Arquivo não encontrado: ${arq}`); process.exit(1); }
const entrada = lerEntrada(arq);
if (entrada.erro) { console.log(`FALHA ${arq}: ${entrada.erro}.`); process.exit(1); }
const extraido = extrairLista(entrada.texto);
if (extraido.erro) { console.log(`FALHA ${extraido.erro}. Peça ao Gemini para responder só com o JSON.`); process.exit(1); }

const tabela = arg('codigos') ?? join(RAIZ, 'materiais', 'pedidos-gemini', `${habilidade}.codigos.json`);
if (arg('codigos') && !existsSync(tabela)) { console.log(`Tabela de códigos não encontrada: ${tabela}`); process.exit(1); }
const codigos = existsSync(tabela) ? conferirCodigos(JSON.parse(readFileSync(tabela, 'utf8')), extraido.lista) : { avisosLote: [], avisosPorPos: {} };
const ligadas = ligarImagens(extraido.lista, entrada.arquivos);
const finais = await finalizarImagens(ligadas.imagens);
const juntar = (...partes) => partes.reduce((o, p) => { for (const [k, v] of Object.entries(p)) (o[k] ??= []).push(...v); return o; }, {});

const lote = (arg('lote') ?? `${habilidade}-${dataLocal()}`).replace(/[^\w.-]/g, '-');
const r = registrarLote({
  itens: ligadas.itens, habilidade, lote, avisosExtracao: [...extraido.avisos, ...entrada.avisos],
  externo: { problemasPorPos: ligadas.problemas, avisosPorPos: juntar(codigos.avisosPorPos, ligadas.avisos, finais.avisos),
    avisosLote: [...codigos.avisosLote, ...ligadas.avisosLote], imagens: finais.imagens, info: finais.info },
});
process.exit(r.recusadas.length ? 2 : 0);
