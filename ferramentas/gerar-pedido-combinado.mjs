// Gera UM pedido para o Gemini com as questões que faltam (5) e o apoio visual das habilidades antigas (68 questões com imagem).
// Uso (na raiz): node ferramentas/gerar-pedido-combinado.mjs
// Saída: materiais/pedidos-gemini/combinado-2026-12-21.md (cole no Gemini) e as tabelas de códigos em
// materiais/pedidos-gemini/combinado/<habilidade>.codigos.json (o dividir-resposta-combinada.mjs e o receber-lote usam).
// A volta: node ferramentas/dividir-resposta-combinada.mjs resposta.zip   (separa por habilidade e mostra os receber-lote).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';
import { montarPedido } from './ia/pedido.mjs';
import { montarCodigos } from './ia/codigos.mjs';
import { limparEnunciado } from './calculo/auto.mjs';
import { PLANO_COMBINADO, NUMERO_COMBINADO, montarCombinado } from './ia/combinado.mjs';

const limpar = ({ id, habilidade: h, uso, ativa, fonte, arquivo, habilidadeDoArquivo, ...resto }) => resto;
const c = lerConteudo();
const pasta = join(RAIZ, 'materiais', 'pedidos-gemini');
const pastaCodigos = join(pasta, 'combinado');
mkdirSync(pastaCodigos, { recursive: true });

const partes = PLANO_COMBINADO.map(({ habilidade: codigo, quantidade }) => {
  const habilidade = c.matriz.find((h) => h.codigo === codigo);
  if (!habilidade) throw new Error(`Habilidade ${codigo} não existe na matriz (materiais/habilidades.json).`);
  const dela = c.questoes.filter((q) => q.habilidade === codigo && q.ativa);
  const exemplos = ['multipla_escolha', 'numerica', 'verdadeiro_falso'].map((t) => dela.find((q) => q.tipo === t && !q.figura)).filter(Boolean).slice(0, 2).map(limpar);
  const existentes = dela.map((q) => limparEnunciado(q.enunciado).slice(0, 110));
  const tabela = montarCodigos({ habilidade: codigo, quantidade, numero: NUMERO_COMBINADO, todasComImagem: true });
  writeFileSync(join(pastaCodigos, `${codigo}.codigos.json`), JSON.stringify(tabela, null, 2) + '\n');
  return { habilidade: codigo, quantidade, texto: montarPedido({ habilidade, quantidade, existentes, exemplos, codigos: tabela }) };
});

const arquivo = join(pasta, 'combinado-2026-12-21.md');
writeFileSync(arquivo, montarCombinado(partes));
const total = partes.reduce((s, p) => s + p.quantidade, 0);
console.log(`Pedido combinado: ${total} questões em ${partes.length} habilidades -> ${arquivo}`);
console.log('Tabelas de códigos em materiais/pedidos-gemini/combinado/. Depois da resposta: node ferramentas/dividir-resposta-combinada.mjs <resposta.zip|.json>');
