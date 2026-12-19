// Aba Praticar (repaginação P2a): no topo "Revise seus erros (N)"; abaixo Jogos, Flashcards e Laboratórios.
// Treino relâmpago e Simulado entram na P2b.
import { listarRevisao } from '../db/hab-repo.js';
import { bloco, dupla } from './blocos-aba.js';

export async function render(container) {
  const erros = (await listarRevisao()).filter((f) => f.tipo_item === 'questao').length;
  const textoErros = erros ? 'Refaça as que você errou, com a explicação.' : 'Nenhum erro por enquanto. Os que aparecerem ficam aqui.';
  container.innerHTML = `<div class="pilha aba-blocos" id="t-praticar">
    ${bloco({ href: '#/caderno', icone: 'erros', cor: 'branco', titulo: `Revise seus erros (${erros})`, texto: textoErros, classe: 'bloco-aba--destaque', id: 'bloco-erros' })}
    ${dupla(bloco({ href: '#/jogos', icone: 'jogo', cor: 'roxo', titulo: 'Jogos', texto: 'Partidas rápidas que valem moedas' }),
    bloco({ href: '#/flashcards', icone: 'cartoes', cor: 'ciano', titulo: 'Flashcards', texto: 'Cartões de virar' }))}
    ${bloco({ href: '#/labs', icone: 'lab', cor: 'verde', titulo: 'Laboratórios', texto: 'Experimentos para mexer nos números' })}
  </div>`;
}
