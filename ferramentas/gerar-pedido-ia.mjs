// Gera o texto do pedido para o Gemini (ou outra IA) criar questões.
// Uso (na raiz): node ferramentas/gerar-pedido-ia.mjs --habilidade 9N1.11 [--quantidade 20]
//                node ferramentas/gerar-pedido-ia.mjs --bimestre 1 [--quantidade 20]   (um pedido por habilidade do bimestre)
//                acrescente --tipos-novos para pedir também lacuna, predição, análise do erro, ordenar, ligar pares e cálculo guiado (~30%)
// Saída: materiais/pedidos-gemini/<habilidade>.md (cole o conteúdo no Gemini; salve a resposta num arquivo e use receber-lote.mjs).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';
import { montarPedido } from './ia/pedido.mjs';
import { limparEnunciado } from './calculo/auto.mjs';

const arg = (nome, padrao) => { const i = process.argv.indexOf(`--${nome}`); return i > 0 ? process.argv[i + 1] : padrao; };
const quantidade = Number(arg('quantidade', 20));
const c = lerConteudo();
const codigos = arg('bimestre')
  ? c.indice.habilidades.filter((h) => h.bimestre === Number(arg('bimestre'))).sort((a, b) => a.ordem - b.ordem).map((h) => h.codigo)
  : [arg('habilidade')];
if (!codigos[0] || !Number.isInteger(quantidade) || quantidade < 3 || quantidade > 40) {
  console.log('Uso: node ferramentas/gerar-pedido-ia.mjs --habilidade 9N1.11 [--quantidade 20]   (de 3 a 40 questões)\n  ou: --bimestre 1');
  process.exit(1);
}
const limpar = ({ id, habilidade: h, uso, ativa, fonte, arquivo, habilidadeDoArquivo, ...resto }) => resto;
const pasta = join(RAIZ, 'materiais', 'pedidos-gemini');
mkdirSync(pasta, { recursive: true });

for (const codigo of codigos) {
  const habilidade = c.matriz.find((h) => h.codigo === codigo);
  if (!habilidade) { console.log(`Habilidade ${codigo} não existe na matriz (materiais/habilidades.json).`); process.exit(1); }
  const dela = c.questoes.filter((q) => q.habilidade === codigo && q.ativa);
  const exemplos = ['multipla_escolha', 'numerica', 'verdadeiro_falso'].map((t) => dela.find((q) => q.tipo === t && !q.figura)).filter(Boolean).slice(0, 2).map(limpar);
  const existentes = dela.map((q) => limparEnunciado(q.enunciado).slice(0, 110));
  const tiposNovos = process.argv.includes('--tipos-novos');
  writeFileSync(join(pasta, `${codigo}.md`), montarPedido({ habilidade, quantidade, existentes, exemplos, tiposNovos }));
  console.log(`${codigo}: pedido de ${quantidade} questões em materiais/pedidos-gemini/${codigo}.md (${existentes.length} enunciados existentes listados${process.argv.includes('--tipos-novos') ? '; com os tipos novos' : ''})`);
}
console.log('Próximo: cole o texto no Gemini, salve a resposta (JSON) num arquivo e rode: node ferramentas/receber-lote.mjs resposta.json --habilidade <código>');
