// Aba Estudar (repaginação P2): busca "O que você quer rever?" (P2c) e os blocos Lições, Colinhas, Glossário, Tabelas e Extras.
// A busca é local (sem internet), ignora acento e só mostra o que já foi liberado (js/motor/busca-estudo.js).
import * as hab from '../db/hab-repo.js';
import { carregarGlossario } from '../util/extras.js';
import { montarIndice, buscarEstudo, TIPOS } from '../motor/busca-estudo.js';
import { listaTabelas } from '../motor/tabelas.js';
import { itensExtras } from './extras.js';
import { bloco, dupla } from './blocos-aba.js';
import { esc } from './comum.js';
import * as licoes from './estudar-licoes.js';

const resultado = (r) => `<li><a class="card estudar-achado" href="${esc(r.href)}">
  <span class="rotulo">${TIPOS[r.tipo]}</span><span class="estudar-achado__titulo">${esc(r.titulo)}</span>
  ${r.sub ? `<span class="pequeno suave estudar-achado__sub">${esc(r.sub)}</span>` : ''}</a></li>`;

async function indice() {
  const estado = await hab.carregarEstado();
  return montarIndice({ habilidades: estado.habilidades, licoes: await hab.listarLicoesHab(), liberadas: estado.liberadas,
    termos: await carregarGlossario(), tabelas: listaTabelas(), extras: itensExtras() });
}

let ultimaBusca = ''; // quem abre um resultado e volta reencontra a busca

export async function render(container, params = [], ctx = {}) {
  if (params[0] === 'licoes') { await licoes.render(container); return; }
  container.innerHTML = `<div class="pilha aba-blocos" id="t-estudar">
    <section class="card pilha-sm estudar-busca" role="search">
      <label for="busca-estudar" class="estudar-busca__rotulo">O que você quer rever?</label>
      <input id="busca-estudar" class="campo-busca" type="search" placeholder="Ex.: potência, Pitágoras, juros" autocomplete="off">
      <p class="pequeno suave" id="conta-estudar" aria-live="polite"></p>
    </section>
    <ul class="lista-simples pilha-sm" role="list" id="achados-estudar" hidden></ul>
    <div class="pilha aba-blocos" id="blocos-estudar">
    ${bloco({ href: '#/estudar/licoes', icone: 'livro', cor: 'ciano', titulo: 'Lições', texto: 'Reveja as lições já abertas', id: 'bloco-licoes' })}
    ${dupla(bloco({ href: '#/colinhas', icone: 'nota', cor: 'amarelo', titulo: 'Colinhas', texto: 'Fichas curtas das habilidades' }),
    bloco({ href: '#/glossario', icone: 'letras', cor: 'roxo', titulo: 'Glossário', texto: 'Termos do ano' }))}
    ${dupla(bloco({ href: '#/tabelas', icone: 'tabela', cor: 'verde', titulo: 'Tabelas', texto: 'Para consultar' }),
    bloco({ href: '#/extras', icone: 'mais', cor: 'laranja', titulo: 'Extras', texto: 'Materiais para ler mais' }))}
    </div>
  </div>`;
  const campo = container.querySelector('#busca-estudar');
  campo.value = ctx.voltando ? ultimaBusca : ''; // antes de carregar a lista, para não apagar o que o aluno já digitou
  const itens = await indice();
  const lista = container.querySelector('#achados-estudar');
  const conta = container.querySelector('#conta-estudar');
  const blocos = container.querySelector('#blocos-estudar');
  const buscar = () => {
    ultimaBusca = campo.value;
    const q = campo.value.trim();
    const achados = buscarEstudo(itens, q);
    const buscando = q.length >= 2;
    lista.hidden = !buscando; blocos.hidden = buscando;
    lista.innerHTML = achados.map(resultado).join('');
    conta.textContent = !buscando ? '' : achados.length
      ? `${achados.length} ${achados.length === 1 ? 'resultado' : 'resultados'}.`
      : 'Nada encontrado no que já foi liberado. Tente outra palavra.';
  };
  campo.addEventListener('input', buscar);
  buscar();
}
