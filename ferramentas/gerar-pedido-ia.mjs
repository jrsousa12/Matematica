// Gera o texto do pedido para o Gemini (ou outra IA) criar questões.
// Uso (na raiz): node ferramentas/gerar-pedido-ia.mjs --habilidade 9N1.11 [--quantidade 50]
//                node ferramentas/gerar-pedido-ia.mjs --bimestre 1 [--quantidade 50]   (um pedido por habilidade do bimestre)
//                --numero N: número do lote nos códigos das questões (9N1.7-L<N>-01...; padrão 1)
//                Pelo menos metade das questões leva imagem em toda habilidade (diretriz de 19/12/2026; mais nas difíceis e médias).
//                acrescente --tipos-novos para pedir também lacuna, predição, análise do erro, ordenar, ligar pares e cálculo guiado (~30%)
//                ou --so-tipos-novos: o lote inteiro só desses 6 tipos (padrão 12 questões, 2 de cada), para habilidade que já tem 50
// Saída: materiais/pedidos-gemini/<habilidade>.md (cole o conteúdo no Gemini; salve a resposta num arquivo e use receber-lote.mjs)
// e <habilidade>.codigos.json (a tabela de códigos, que o receber-lote usa para conferir o que voltou).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';
import { montarPedido } from './ia/pedido.mjs';
import { montarCodigos } from './ia/codigos.mjs';
import { SO_NOVOS, TIPOS_NOVOS_PEDIDO } from './ia/pedido-tipos-novos.mjs';
import { limparEnunciado } from './calculo/auto.mjs';

const arg = (nome, padrao) => { const i = process.argv.indexOf(`--${nome}`); return i > 0 ? process.argv[i + 1] : padrao; };
const so = process.argv.includes('--so-tipos-novos');
const tiposNovos = so ? SO_NOVOS : process.argv.includes('--tipos-novos');
const quantidade = Number(arg('quantidade', so ? 12 : 50));
const numero = Number(arg('numero', 1));
const c = lerConteudo();
const codigos = arg('bimestre')
  ? c.indice.habilidades.filter((h) => h.bimestre === Number(arg('bimestre'))).sort((a, b) => a.ordem - b.ordem).map((h) => h.codigo)
  : [arg('habilidade')];
if (!codigos[0] || !Number.isInteger(quantidade) || quantidade < 3 || quantidade > 50 || !Number.isInteger(numero) || numero < 1) {
  console.log('Uso: node ferramentas/gerar-pedido-ia.mjs --habilidade 9N1.11 [--quantidade 50] [--numero 1]   (de 3 a 50 questões; padrão 50)\n  ou: --bimestre 1');
  process.exit(1);
}
const limpar = ({ id, habilidade: h, uso, ativa, fonte, arquivo, habilidadeDoArquivo, ...resto }) => resto;
const pasta = join(RAIZ, 'materiais', 'pedidos-gemini');
mkdirSync(pasta, { recursive: true });

for (const codigo of codigos) {
  const habilidade = c.matriz.find((h) => h.codigo === codigo);
  if (!habilidade) { console.log(`Habilidade ${codigo} não existe na matriz (materiais/habilidades.json).`); process.exit(1); }
  const dela = c.questoes.filter((q) => q.habilidade === codigo && q.ativa);
  const exemplos = (so ? TIPOS_NOVOS_PEDIDO : ['multipla_escolha', 'numerica', 'verdadeiro_falso']).map((t) => dela.find((q) => q.tipo === t && !q.figura)).filter(Boolean).slice(0, 2).map(limpar);
  const existentes = dela.map((q) => limparEnunciado(q.enunciado).slice(0, 110));
  const tabela = montarCodigos({ habilidade: codigo, quantidade, numero, tiposNovos });
  writeFileSync(join(pasta, `${codigo}.md`), montarPedido({ habilidade, quantidade, existentes, exemplos, tiposNovos, codigos: tabela }));
  writeFileSync(join(pasta, `${codigo}.codigos.json`), JSON.stringify(tabela, null, 2) + '\n');
  console.log(`${codigo}: pedido de ${quantidade} questões em materiais/pedidos-gemini/${codigo}.md (${existentes.length} enunciados existentes listados${so ? '; só tipos novos' : tiposNovos ? '; com os tipos novos' : ''})`);
}
console.log('Próximo: cole o texto no Gemini, salve a resposta (JSON) num arquivo e rode: node ferramentas/receber-lote.mjs resposta.json --habilidade <código>');
