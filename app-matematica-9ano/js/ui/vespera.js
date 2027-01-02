// Plano da véspera (F5.2, #/vespera): na véspera e no dia da prova, três passos guiados:
// ficha-resumo, revisão-relâmpago (treino dos erros do caderno) e mini-simulado. Só desenha; os dados vêm de resumo-vespera.js.

import { resumoVespera } from '../motor/resumo-vespera.js';
import { iniciarTreinoErros } from '../motor/sessao.js';
import { iniciarMiniSimulado } from '../motor/sessao-simulado.js';
import { textoFaltam } from '../motor/prova.js';
import { esc, toast } from './comum.js';

const passo = (n, titulo, corpo) => `<section class="card pilha-sm"><span class="rotulo">Passo ${n}</span><h2>${titulo}</h2>${corpo}</section>`;

function passoFichas(fichas) {
  if (!fichas.length) return passo(1, 'Ficha-resumo', '<p class="pequeno suave">Ainda não há fichas abertas para esta prova. Veja as suas colinhas em Estudar.</p>');
  return passo(1, 'Ficha-resumo', `<p class="pequeno">Leia as fichas das habilidades que mais pedem revisão.</p>
    <ul class="lista-simples" role="list">${fichas.map((f) => `<li><a class="botao botao--secundario botao--compacto" href="#/ficha/${esc(f.codigo)}">
      ${esc(f.codigo)} · ${esc(f.titulo)}</a></li>`).join('')}</ul>`);
}

const passoErros = (r) => passo(2, 'Revisão-relâmpago', r.erros
  ? `<p class="pequeno">Refaça até 8 questões que você já errou.</p>
     <button class="botao botao--secundario" data-vespera="erros" ${r.sessaoEmAndamento ? 'disabled' : ''}>Treinar meus erros (${r.erros})</button>`
  : '<p class="pequeno suave">Você não tem erros no caderno agora. Pode pular este passo.</p>');

const passoMini = (r) => passo(3, 'Mini-simulado', r.miniLivre
  ? `<p class="pequeno">10 questões, como na prova: o resultado só aparece no fim.</p>
     <button class="botao" data-vespera="mini" ${r.sessaoEmAndamento ? 'disabled' : ''}>Fazer o mini-simulado</button>`
  : '<p class="pequeno suave">Você já fez o mini-simulado desta semana. Na segunda-feira tem outro.</p>');

export async function render(container, params, { navegar }) {
  const r = await resumoVespera();
  if (!r.prova) { navegar('home'); return; }
  container.innerHTML = `<div class="pilha">
    <section class="card pilha-sm"><span class="rotulo">Plano da véspera</span><h1>${esc(textoFaltam(r.prova))}</h1>
      <p class="pequeno suave">Três passos curtos para chegar tranquilo. Faça na ordem que preferir.</p>
      ${r.sessaoEmAndamento ? '<p class="pequeno">Termine a sessão em andamento (na tela inicial) antes de começar um passo.</p>' : ''}</section>
    ${passoFichas(r.fichas)}${passoErros(r)}${passoMini(r)}
    <a class="botao botao--secundario botao--voltar" href="#/home">Voltar ao início</a></div>`;
  container.querySelectorAll('[data-vespera]').forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    const sessao = b.dataset.vespera === 'erros' ? await iniciarTreinoErros() : await iniciarMiniSimulado();
    if (!sessao) { toast('Não há questões disponíveis agora.'); b.disabled = false; return; }
    navegar('pratica');
  }));
}
