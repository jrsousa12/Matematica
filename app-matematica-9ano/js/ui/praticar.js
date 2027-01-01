// Aba Praticar (repaginação P2): no topo "Revise seus erros (N)"; abaixo Contas do dia, Treino relâmpago, Jogos, Flashcards,
// Simulado, Olimpíadas e Laboratórios. Relâmpago e Simulado abrem as telas #/praticar/relampago e #/praticar/simulado (P2b).
import { listarRevisao } from '../db/hab-repo.js';
import { bloco, dupla } from './blocos-aba.js';
import * as relampago from './praticar-relampago.js';
import * as simulado from './praticar-simulado.js';
import * as revisao from './praticar-revisao.js';
import { simuladoPendente, HTML_BOLINHA } from './aviso-simulado.js';

const SUBTELAS = { relampago, simulado, revisao };

export async function render(container, params = [], { navegar }) {
  const sub = SUBTELAS[params[0]];
  if (sub) { await sub.render(container, navegar); return; }
  const erros = (await listarRevisao()).filter((f) => f.tipo_item === 'questao').length;
  const aviso = (await simuladoPendente()) ? HTML_BOLINHA : '';
  const textoErros = erros ? 'Refaça as que você errou, com a explicação.' : 'Nenhum erro por enquanto. Os que aparecerem ficam aqui.';
  container.innerHTML = `<div class="pilha aba-blocos" id="t-praticar">
    ${bloco({ href: '#/caderno', icone: 'erros', titulo: `Revise seus erros (${erros})`, texto: textoErros, classe: erros ? 'bloco-aba--destaque' : '', id: 'bloco-erros' })}
    ${bloco({ href: '#/contas', icone: 'contas', titulo: 'Contas do dia', texto: '10 contas, uns 5 minutos', id: 'bloco-contas' })}
    ${bloco({ href: '#/praticar/relampago', icone: 'raio', titulo: 'Treino relâmpago', texto: '60 segundos, valendo recorde', id: 'bloco-relampago' })}
    ${dupla(bloco({ href: '#/jogos', icone: 'jogo', titulo: 'Jogos', texto: 'Partidas rápidas que valem moedas' }),
    bloco({ href: '#/flashcards', icone: 'cartoes', titulo: 'Flashcards', texto: 'Cartões de virar' }))}
    ${bloco({ href: '#/praticar/simulado', icone: 'alvo', titulo: 'Simulado', texto: 'Mini da semana ou com código', id: 'bloco-simulado', extra: aviso })}
    ${bloco({ href: '#/praticar/revisao', icone: 'cartoes', titulo: 'Revisão com código', texto: 'As questões que o professor separou', id: 'bloco-revisao' })}
    ${bloco({ href: '#/olimpiadas', icone: 'olimpiada', titulo: 'Olimpíadas', texto: 'Treino para a OBMEP e a OLITEF', id: 'bloco-olimpiadas' })}
    ${bloco({ href: '#/labs', icone: 'lab', titulo: 'Laboratórios', texto: 'Experimentos para mexer nos números' })}
  </div>`;
}
