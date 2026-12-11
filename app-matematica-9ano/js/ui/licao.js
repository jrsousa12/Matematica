// Lição em telas curtas (Fase 3, parte 3f): texto, exemplos resolvidos passo a passo e, no meio, um exercício
// guiado com uma questão fácil da habilidade (não vale XP nem entra no domínio). Ao fim, a ficha-resumo.
// O conteúdo vem do autor (JSON versionado) e pode ter HTML simples (sup, sub, frac).

import { db } from '../db/schema.js';
import { registrarEvento } from '../db/progress-repo.js';
import { listarQuestoesHab } from '../db/hab-repo.js';
import { avaliarResposta, respostaCerta } from '../motor/avaliar.js';
import { corpoQuestao, ligarQuestao, marcarCorrecao } from './questao-ui.js';
import { esc } from './comum.js';

const passoHtml = (t) => (/^Resposta:/i.test(t) ? `<li class="passo-resposta"><strong>${t}</strong></li>` : `<li>${t}</li>`);

function telaTexto(t) {
  return `<section class="card pilha-sm tela-licao"><p>${t.texto}</p></section>`;
}

function telaExemplo(t) {
  return `<section class="card pilha-sm exemplo tela-licao">
    <span class="rotulo">${esc(t.titulo || 'Exemplo')}</span>
    <p><strong>${t.enunciado}</strong></p>
    <ul class="passos" id="passos">${t.passos.map((p) => passoHtml(p).replace('<li', '<li class="oculto"')).join('')}</ul>
    <button class="botao botao--secundario" id="revelar">Mostrar o próximo passo</button>
  </section>`;
}

function telaGuiada(q) {
  return `<section class="card pilha tela-licao" data-formato="${q.tipo}">
    <span class="rotulo">Agora é com você</span>
    <p class="pequeno suave">Tente resolver. Aqui você pode errar à vontade: não vale XP.</p>
    ${corpoQuestao(q)}
    <div id="resposta-guiada" aria-live="polite"></div>
  </section>`;
}

function telaFim(licao) {
  return `<section class="card pilha-sm tela-licao centro">
    <h2>Fim da lição</h2>
    <p class="suave">Você pode reler a ficha-resumo quando quiser.</p>
    <a class="botao" href="#/ficha/${licao.habilidade}">Ver a ficha-resumo</a>
    <a class="botao botao--secundario" href="#/habilidade/${licao.habilidade}">Treinar esta habilidade</a>
  </section>`;
}

// Monta a lista de telas: as da lição, com o exercício guiado depois do primeiro exemplo, e a tela final.
export function montarTelas(licao, guiada) {
  const telas = licao.telas.map((t) => ({ ...t }));
  const i = telas.findIndex((t) => t.tipo === 'exemplo');
  if (guiada && i >= 0) telas.splice(i + 1, 0, { tipo: 'guiada', questao: guiada });
  telas.push({ tipo: 'fim' });
  return telas;
}

function ligarTela(area, tela) {
  if (tela.tipo === 'exemplo') {
    const passos = [...area.querySelectorAll('#passos li')];
    const botao = area.querySelector('#revelar');
    botao.addEventListener('click', () => {
      const prox = passos.find((p) => p.classList.contains('oculto'));
      if (prox) prox.classList.remove('oculto');
      if (!passos.some((p) => p.classList.contains('oculto'))) botao.classList.add('oculto');
    });
  }
  if (tela.tipo === 'guiada') {
    const q = tela.questao;
    ligarQuestao(area, q, async (bruto) => {
      const r = avaliarResposta(q, bruto);
      if (!r.lida) { area.querySelector('#resposta-guiada').textContent = 'Digite um número, por exemplo 3/4 ou 0,75.'; return false; }
      marcarCorrecao(area, q, bruto, r.correta, respostaCerta(q));
      area.querySelector('#resposta-guiada').innerHTML = `<div class="feedback ${r.correta ? 'feedback--acerto' : 'feedback--erro'}">
        <p class="feedback__titulo"><span class="feedback__texto">${r.correta ? 'Muito bem!' : `A resposta certa é ${respostaCerta(q)}.`}</span></p>
        <p class="pequeno">${r.correta ? q.explicacao_acerto : q.explicacao_erro}</p></div>`;
      return true;
    });
  }
}

export async function render(container, params, { navegar }) {
  const licao = await db.licoes_hab.get(params[0]);
  if (!licao) {
    container.innerHTML = `<div class="card pilha-sm"><h2>Lição em breve</h2>
      <p class="suave">Esta lição ainda não foi publicada.</p><a class="botao" href="#/mapa">Voltar ao mapa</a></div>`;
    return;
  }
  registrarEvento('licao_aberta', { licao_id: licao.id });
  const faceis = (await listarQuestoesHab()).filter((q) => q.habilidade === licao.habilidade && q.dificuldade === 'facil'
    && q.uso !== 'diagnostica' && q.ativa !== false && q.tipo !== 'numerica');
  const telas = montarTelas(licao, faceis[0]);
  let n = 0;

  const mostrar = () => {
    const t = telas[n];
    const corpo = t.tipo === 'texto' ? telaTexto(t) : t.tipo === 'exemplo' ? telaExemplo(t)
      : t.tipo === 'guiada' ? telaGuiada(t.questao) : telaFim(licao);
    container.innerHTML = `
      <article class="pilha">
        <div class="pilha-sm">
          <span class="rotulo">${esc(licao.habilidade)} · Tela ${n + 1} de ${telas.length}</span>
          <h1>${esc(licao.titulo)}</h1>
          <div class="pontos" aria-hidden="true">${telas.map((_, i) => `<span class="${i < n ? 'feito' : i === n ? 'atual' : ''}"></span>`).join('')}</div>
        </div>
        ${corpo}
        <div class="linha linha--entre navegacao-licao">
          <button class="botao botao--fantasma" id="voltar" ${n === 0 ? 'disabled' : ''}>Voltar</button>
          ${n < telas.length - 1 ? '<button class="botao" id="avancar">Continuar</button>'
    : `<a class="botao botao--fantasma" href="#/habilidade/${licao.habilidade}">Sair</a>`}
        </div>
      </article>`;
    ligarTela(container.querySelector('.tela-licao'), t);
    container.querySelector('#voltar').addEventListener('click', () => { n -= 1; mostrar(); });
    container.querySelector('#avancar')?.addEventListener('click', () => { n += 1; mostrar(); window.scrollTo(0, 0); });
  };
  mostrar();
}
