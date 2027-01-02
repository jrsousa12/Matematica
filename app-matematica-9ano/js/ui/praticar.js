// Aba Praticar (organização das telas, aprovada em 02/01/2027): "Tenho um código" no alto e 3 grupos: Estudar para valer,
// Treino rápido e Explorar. Relâmpago e Simulado abrem as telas #/praticar/relampago e #/praticar/simulado;
// #/praticar/codigo (e o endereço antigo da revisão) abre esta aba já com a janela do código.
import { listarRevisao } from '../db/hab-repo.js';
import { bloco, dupla } from './blocos-aba.js';
import * as relampago from './praticar-relampago.js';
import * as simulado from './praticar-simulado.js';
import { abrirCodigo } from './codigo-unico.js';
import { desenhoEstudo } from './desenhos-estudo.js';
import { simuladoPendente, HTML_BOLINHA } from './aviso-simulado.js';

const SUBTELAS = { relampago, simulado };

const grupo = (id, titulo, texto, blocos) => `<section class="grupo-aba pilha aba-blocos" aria-labelledby="grupo-${id}">
  <div class="grupo-aba__titulo"><h2 id="grupo-${id}">${titulo}</h2><p class="pequeno suave">${texto}</p></div>${blocos}</section>`;

const BOTAO_CODIGO = `<button type="button" class="card bloco-aba bloco-codigo" id="bloco-codigo">
  <span class="bloco-aba__icone">${desenhoEstudo('bilhete')}</span>
  <span class="bloco-aba__texto"><span class="bloco-aba__titulo">Tenho um código</span><span class="pequeno suave">O que o professor passou para você</span></span></button>`;

export async function render(container, params = [], { navegar }) {
  const sub = SUBTELAS[params[0]];
  if (sub) { await sub.render(container, navegar); return; }
  const erros = (await listarRevisao()).filter((f) => f.tipo_item === 'questao').length;
  const aviso = (await simuladoPendente()) ? HTML_BOLINHA : '';
  const textoErros = erros ? 'Refaça as que você errou, com a explicação.' : 'Nenhum erro por enquanto. Os que aparecerem ficam aqui.';
  container.innerHTML = `<div class="pilha" id="t-praticar">${BOTAO_CODIGO}
    ${grupo('estudar', 'Estudar para valer', 'Para aprender e se preparar para a prova',
    bloco({ href: '#/caderno', icone: 'erros', titulo: `Revise seus erros (${erros})`, texto: textoErros, classe: erros ? 'bloco-aba--destaque' : '', id: 'bloco-erros' })
    + dupla(bloco({ href: '#/praticar/simulado', icone: 'alvo', titulo: 'Simulado', texto: 'O mini da semana', id: 'bloco-simulado', extra: aviso }),
      bloco({ href: '#/olimpiadas', icone: 'olimpiada', titulo: 'Olimpíadas', texto: 'OBMEP e OLITEF', id: 'bloco-olimpiadas' })))}
    ${grupo('rapido', 'Treino rápido', 'Cabe em poucos minutos',
    bloco({ href: '#/contas', icone: 'contas', titulo: 'Contas do dia', texto: '10 contas, uns 5 minutos', id: 'bloco-contas' })
    + dupla(bloco({ href: '#/praticar/relampago', icone: 'raio', titulo: 'Relâmpago', texto: '60 segundos, valendo recorde', id: 'bloco-relampago' }),
      bloco({ href: '#/flashcards', icone: 'cartoes', titulo: 'Flashcards', texto: 'Cartões de virar' })))}
    ${grupo('explorar', 'Explorar', 'Para brincar e experimentar',
    dupla(bloco({ href: '#/jogos', icone: 'jogo', titulo: 'Jogos', texto: 'Partidas que valem moedas' }),
      bloco({ href: '#/labs', icone: 'lab', titulo: 'Laboratórios', texto: 'Mexa nos números' })))}
  </div>`;
  container.querySelector('#bloco-codigo').addEventListener('click', () => abrirCodigo(navegar));
  if (['codigo', 'revisao'].includes(params[0])) {
    history.replaceState(null, '', '#/praticar');
    abrirCodigo(navegar);
  }
}
