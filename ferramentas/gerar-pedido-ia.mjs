// Gera o texto do pedido para o Gemini (ou outra IA) criar questões de uma habilidade.
// Uso (na raiz): node ferramentas/gerar-pedido-ia.mjs --habilidade 9N1.11 [--quantidade 20]
// Saída: ferramentas/saida/pedidos/<habilidade>.md (cole o conteúdo no Gemini; salve a resposta num arquivo e use receber-lote.mjs).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';
import { montarPedido } from './ia/pedido.mjs';
import { limparEnunciado } from './calculo/auto.mjs';

const arg = (nome, padrao) => { const i = process.argv.indexOf(`--${nome}`); return i > 0 ? process.argv[i + 1] : padrao; };
const codigo = arg('habilidade');
const quantidade = Number(arg('quantidade', 20));
if (!codigo || !Number.isInteger(quantidade) || quantidade < 3 || quantidade > 40) {
  console.log('Uso: node ferramentas/gerar-pedido-ia.mjs --habilidade 9N1.11 [--quantidade 20]   (de 3 a 40 questões)');
  process.exit(1);
}
const c = lerConteudo();
const habilidade = c.matriz.find((h) => h.codigo === codigo);
if (!habilidade) { console.log(`Habilidade ${codigo} não existe na matriz (materiais/habilidades.json).`); process.exit(1); }

const dela = c.questoes.filter((q) => q.habilidade === codigo && q.ativa);
const limpar = ({ id, habilidade: h, uso, ativa, fonte, arquivo, habilidadeDoArquivo, ...resto }) => resto;
const exemplos = ['multipla_escolha', 'numerica', 'verdadeiro_falso'].map((t) => dela.find((q) => q.tipo === t && !q.figura)).filter(Boolean).slice(0, 2).map(limpar);
const existentes = dela.map((q) => limparEnunciado(q.enunciado).slice(0, 110));

const texto = montarPedido({ habilidade, quantidade, existentes, exemplos });
const pasta = join(RAIZ, 'ferramentas', 'saida', 'pedidos');
mkdirSync(pasta, { recursive: true });
const arquivo = join(pasta, `${codigo}.md`);
writeFileSync(arquivo, texto);
console.log(`Pedido de ${quantidade} questões de ${codigo} salvo em ${arquivo.slice(RAIZ.length + 1)} (${existentes.length} enunciados existentes listados).`);
console.log('Próximo: cole o texto no Gemini, salve a resposta (JSON) num arquivo e rode: node ferramentas/receber-lote.mjs resposta.json --habilidade ' + codigo);
