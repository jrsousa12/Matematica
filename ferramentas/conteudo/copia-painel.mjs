// Cópia dos motores do app para o painel do professor (Fase 5, parte 5a).
// O painel monta o código da liberação e do simulado com as MESMAS funções do app; por isso leva uma cópia
// idêntica delas em painel-professor-9ano/js/compartilhado/ (mesma estrutura de pastas, para os imports
// relativos continuarem valendo). Quem grava é o publicar-conteudo.mjs; o conferir-versoes.mjs acusa cópia velha.
// Nunca editar js/compartilhado/ à mão: mudar no app e rodar node ferramentas/publicar-conteudo.mjs.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from './leitor.mjs';

export const PASTA_COMPARTILHADA = join(RAIZ, 'painel-professor-9ano', 'js', 'compartilhado');

// [origem relativa à raiz do repositório, destino relativo a js/compartilhado/]
export const COPIAS = [
  ['app-matematica-9ano/js/motor/liberacao.js', 'motor/liberacao.js'],
  ['app-matematica-9ano/js/motor/codigo-simulado.js', 'motor/codigo-simulado.js'],
  ['app-matematica-9ano/js/motor/codigo-revisao.js', 'motor/codigo-revisao.js'],
  ['app-matematica-9ano/js/motor/desafio.js', 'motor/desafio.js'],
  ['app-matematica-9ano/js/motor/simulado.js', 'motor/simulado.js'],
  ['app-matematica-9ano/js/motor/missao.js', 'motor/missao.js'],
  ['app-matematica-9ano/js/motor/trilha-adaptada.js', 'motor/trilha-adaptada.js'],
  ['app-matematica-9ano/js/motor/senha-esquecida.js', 'motor/senha-esquecida.js'],
  ['app-matematica-9ano/js/motor/revisao.js', 'motor/revisao.js'],
  ['app-matematica-9ano/js/motor/dominio.js', 'motor/dominio.js'],
  ['app-matematica-9ano/js/motor/conquistas-lista.js', 'motor/conquistas-lista.js'],
  ['app-matematica-9ano/js/util/datas.js', 'util/datas.js'],
  ['app-matematica-9ano/js/motor/avaliar.js', 'motor/avaliar.js'],
  ['app-matematica-9ano/js/motor/resposta-numerica.js', 'motor/resposta-numerica.js'],
  ['app-matematica-9ano/js/motor/imagem.js', 'motor/imagem.js'],
  ['app-matematica-9ano/js/motor/abertas.js', 'motor/abertas.js'],
  ['app-matematica-9ano/js/motor/avisos.js', 'motor/avisos.js'],
  ['app-matematica-9ano/js/motor/olimpiadas-envio.js', 'motor/olimpiadas-envio.js'],
  ['app-matematica-9ano/js/motor/contas.js', 'motor/contas.js'],
  ['app-matematica-9ano/js/motor/contas-numeros.js', 'motor/contas-numeros.js'],
  ['app-matematica-9ano/js/motor/contas-colunas.js', 'motor/contas-colunas.js'],
  ['app-matematica-9ano/js/motor/contas-inteiros.js', 'motor/contas-inteiros.js'],
  ['app-matematica-9ano/js/motor/contas-decimais.js', 'motor/contas-decimais.js'],
  ['app-matematica-9ano/js/motor/contas-fracoes.js', 'motor/contas-fracoes.js'],
  ['app-matematica-9ano/js/motor/contas-sinais.js', 'motor/contas-sinais.js'],
  ['app-matematica-9ano/js/motor/contas-treino.js', 'motor/contas-treino.js'],
  ['app-matematica-9ano/js/motor/contas-juntar.js', 'motor/contas-juntar.js'],
  ['app-matematica-9ano/js/motor/embaralhar.js', 'motor/embaralhar.js'],
  ['app-matematica-9ano/js/motor/lab-numeros.js', 'motor/lab-numeros.js'],
  // o desenhista das figuras do app: o painel mostra e projeta as mesmas tabelas e gráficos
  ['app-matematica-9ano/js/figuras/figuras.js', 'figuras/figuras.js'],
  ['app-matematica-9ano/js/figuras/moldes-algebra.js', 'figuras/moldes-algebra.js'],
  ['app-matematica-9ano/js/figuras/moldes-explicacao.js', 'figuras/moldes-explicacao.js'],
  ['app-matematica-9ano/js/figuras/moldes-geometria.js', 'figuras/moldes-geometria.js'],
  ['app-matematica-9ano/js/figuras/moldes-graficos.js', 'figuras/moldes-graficos.js'],
  ['app-matematica-9ano/js/figuras/moldes-numeros.js', 'figuras/moldes-numeros.js'],
  ['app-matematica-9ano/js/figuras/moldes-planificacao.js', 'figuras/moldes-planificacao.js'],
  ['app-matematica-9ano/js/figuras/moldes-plano.js', 'figuras/moldes-plano.js'],
  ['app-matematica-9ano/js/figuras/moldes-raizes.js', 'figuras/moldes-raizes.js'],
  ['app-matematica-9ano/js/figuras/moldes-retas.js', 'figuras/moldes-retas.js'],
  ['app-matematica-9ano/js/figuras/moldes-semelhanca.js', 'figuras/moldes-semelhanca.js'],
  ['app-matematica-9ano/js/figuras/moldes-solidos.js', 'figuras/moldes-solidos.js'],
  ['app-matematica-9ano/js/figuras/moldes-sorteio.js', 'figuras/moldes-sorteio.js'],
  ['app-matematica-9ano/js/figuras/moldes-tabela.js', 'figuras/moldes-tabela.js'],
  ['app-matematica-9ano/js/figuras/pecas.js', 'figuras/pecas.js'],
  ['app-matematica-9ano/js/figuras/regras.js', 'figuras/regras.js'],
  ['ferramentas/analise-distratores.mjs', 'analise-distratores.js']
];

// { 'motor/liberacao.js': texto, ... } sem gravar nada.
export function gerarCopiaMotores() {
  return Object.fromEntries(COPIAS.map(([origem, destino]) => [destino, readFileSync(join(RAIZ, origem), 'utf8')]));
}
