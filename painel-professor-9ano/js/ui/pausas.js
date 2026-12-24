// Aba Liberação: cadastro de férias, recessos e feriados. Vão no calendario.json (campo "pausas");
// no app do aluno a sequência não conta nesses dias e aparece a missão de férias.

import { pausasDoEstado } from '../planejar/calendario.js';
import { formatarDiaBr } from '../util/datas.js';
import { esc } from './comum.js';

export function htmlSecaoPausas() {
  return `<section class="cartao"><h2>Férias, recessos e feriados</h2>
    <p class="suave">Nesses dias o aluno não perde a sequência e pode fazer a missão de férias. Publique o calendario.json de novo depois de mudar.</p>
    <div id="lista-pausas"></div>
    <form class="filtros" id="nova-pausa"><label>Nome<input name="nome" maxlength="40" placeholder="Ex.: Carnaval"></label>
      <label>De<input type="date" name="de" required></label><label>Até (vazio = 1 dia)<input type="date" name="ate"></label>
      <button type="submit" class="botao">Adicionar</button></form></section>`;
}

function htmlLista(pausas) {
  if (!pausas.length) return '<p class="suave">Nenhuma pausa cadastrada.</p>';
  return `<div class="tabela-rolagem"><table class="tabela" id="tabela-pausas"><thead><tr><th>Nome</th><th>De</th><th>Até</th><th></th></tr></thead>
    <tbody>${pausas.map((p, i) => `<tr><td>${esc(p.nome)}</td><td>${formatarDiaBr(p.de)}</td><td>${formatarDiaBr(p.ate)}</td>
      <td><button type="button" class="botao" data-tirar="${i}">Tirar</button></td></tr>`).join('')}</tbody></table></div>`;
}

// ler(): pausas do estado; gravar(lista): salva e redesenha a aba.
export function ligarPausas(el, ler, gravar) {
  const lista = el.querySelector('#lista-pausas');
  const desenhar = () => { lista.innerHTML = htmlLista(pausasDoEstado({ pausas: ler() })); };
  el.querySelector('#nova-pausa').addEventListener('submit', async (e) => {
    e.preventDefault();
    const { nome, de, ate } = Object.fromEntries(new FormData(e.target));
    if (!de) return;
    await gravar(pausasDoEstado({ pausas: [...ler(), { nome, de, ate }] }));
    e.target.reset();
    desenhar();
  });
  lista.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-tirar]');
    if (!b) return;
    await gravar(pausasDoEstado({ pausas: ler() }).filter((_, i) => i !== Number(b.dataset.tirar)));
    desenhar();
  });
  desenhar();
}
