// Aba Praticar (repaginação P2): no topo "Revise seus erros (N)"; abaixo Treino relâmpago, Jogos, Flashcards,
// Simulado e Laboratórios. Relâmpago e Simulado abrem as telas #/praticar/relampago e #/praticar/simulado (P2b).
import { listarRevisao } from '../db/hab-repo.js';
import { bloco, dupla } from './blocos-aba.js';
import * as relampago from './praticar-relampago.js';
import * as simulado from './praticar-simulado.js';
import { simuladoPendente, HTML_BOLINHA } from './aviso-simulado.js';

const SUBTELAS = { relampago, simulado };

export async function render(container, params = [], { navegar }) {
  const sub = SUBTELAS[params[0]];
  if (sub) { await sub.render(container, navegar); return; }
  const erros = (await listarRevisao()).filter((f) => f.tipo_item === 'questao').length;
  const aviso = (await simuladoPendente()) ? HTML_BOLINHA : '';
  const textoErros = erros ? 'Refaça as que você errou, com a explicação.' : 'Nenhum erro por enquanto. Os que aparecerem ficam aqui.';
  container.innerHTML = `<div class="pilha aba-blocos" id="t-praticar">
    ${bloco({ href: '#/caderno', icone: 'erros', cor: 'branco', titulo: `Revise seus erros (${erros})`, texto: textoErros, classe: erros ? 'bloco-aba--destaque' : '', id: 'bloco-erros' })}
    ${bloco({ href: '#/praticar/relampago', icone: 'raio', cor: 'amarelo', titulo: 'Treino relâmpago', texto: '60 segundos, valendo recorde', id: 'bloco-relampago' })}
    ${dupla(bloco({ href: '#/jogos', icone: 'jogo', cor: 'roxo', titulo: 'Jogos', texto: 'Partidas rápidas que valem moedas' }),
    bloco({ href: '#/flashcards', icone: 'cartoes', cor: 'ciano', titulo: 'Flashcards', texto: 'Cartões de virar' }))}
    ${bloco({ href: '#/praticar/simulado', icone: 'alvo', cor: 'laranja', titulo: 'Simulado', texto: 'Mini da semana ou com código', id: 'bloco-simulado', extra: aviso })}
    ${bloco({ href: '#/labs', icone: 'lab', cor: 'verde', titulo: 'Laboratórios', texto: 'Experimentos para mexer nos números' })}
  </div>`;
}
