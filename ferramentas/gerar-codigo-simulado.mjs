// Gera o código de um simulado (Fase 4, parte 4b) pelo terminal. Desde a Fase 5 o professor usa a aba Simulados do painel;
// este script continua útil para conferir um código (--ler) ou gerar sem abrir o painel.
// Uso (na raiz):
//   node ferramentas/gerar-codigo-simulado.mjs --bimestre 1                      (bimestre inteiro, 20 questões)
//   node ferramentas/gerar-codigo-simulado.mjs --bimestre 1 --habilidades 9N1.5,9N2.1 --quantidade 10
//   node ferramentas/gerar-codigo-simulado.mjs --bimestre 1 --semente 77         (repete um código já dado)
//   node ferramentas/gerar-codigo-simulado.mjs --ler S-XXXX-XXXX                 (mostra o que um código guarda)
// Monta a prova com o conteúdo publicado no app (js/data/2027/), igual ao celular, e lista as questões.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  criarCodigoSimulado, lerCodigoSimulado, mascaraDe, habilidadesDoBimestre, habilidadesDoCodigo, montarSimuladoCodigo, MAX_SEMENTE
} from '../app-matematica-9ano/js/motor/codigo-simulado.js';

const DADOS = join(dirname(fileURLToPath(import.meta.url)), '..', 'app-matematica-9ano', 'js', 'data', '2027');
const ler = (nome) => JSON.parse(readFileSync(join(DADOS, nome), 'utf8'));

export function carregarConteudo() {
  const indice = ler('indice.json');
  const questoes = indice.bimestres.flatMap((b) => ler(b.arquivo).questoes);
  return { habilidades: indice.habilidades, questoes, content_version: indice.content_version };
}

function argumentos(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) a[argv[i].slice(2)] = argv[i + 1];
  return a;
}

function mostrar(conteudo, codigo) {
  const lido = lerCodigoSimulado(codigo);
  const { codigos } = habilidadesDoCodigo(lido, conteudo.habilidades);
  const prova = montarSimuladoCodigo(conteudo, lido);
  console.log(`Código: ${lido.codigo}`);
  console.log(`${lido.bimestre}º bimestre, ${lido.quantidade} questões, semente ${lido.semente} (conteúdo ${conteudo.content_version})`);
  console.log(`Habilidades: ${codigos.join(', ')}`);
  if (!prova) { console.log('AVISO: não há questões para estas habilidades no conteúdo publicado.'); return; }
  const comQuestao = new Set(conteudo.questoes.filter((q) => q.ativa !== false && q.uso !== 'diagnostica').map((q) => q.habilidade));
  const vazias = codigos.filter((c) => !comQuestao.has(c));
  if (vazias.length) console.log(`AVISO: ainda sem questões (ficam fora da prova): ${vazias.join(', ')}.`);
  if (prova.itens.length < lido.quantidade) console.log(`AVISO: só há questões para ${prova.itens.length} das ${lido.quantidade}.`);
  const nomes = ['', 'fácil', 'média', 'difícil'];
  prova.itens.forEach((i, n) => console.log(`${String(n + 1).padStart(2)}. ${i.questao_id}  ${i.habilidade}  ${nomes[i.nivel]}`));
}

function principal() {
  const a = argumentos(process.argv.slice(2));
  const conteudo = carregarConteudo();
  if (a.ler) {
    if (!lerCodigoSimulado(a.ler).valido) { console.error('Código inválido (erro de digitação?).'); process.exit(1); }
    return mostrar(conteudo, a.ler);
  }
  const bimestre = Number(a.bimestre);
  const doBim = habilidadesDoBimestre(conteudo.habilidades, bimestre);
  if (!doBim.length) { console.error('Informe --bimestre 1, 2, 3 ou 4.'); process.exit(1); }
  const escolhidas = a.habilidades ? a.habilidades.split(',').map((s) => s.trim()).filter(Boolean) : doBim;
  const quantidade = Number(a.quantidade ?? 20);
  const semente = a.semente !== undefined ? Number(a.semente) : Math.floor(Math.random() * (MAX_SEMENTE + 1));
  try {
    mostrar(conteudo, criarCodigoSimulado({ bimestre, mascara: mascaraDe(conteudo.habilidades, bimestre, escolhidas), quantidade, semente }));
  } catch (e) {
    console.error(`Não deu para gerar: ${e.message}.`);
    process.exit(1);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) principal();
