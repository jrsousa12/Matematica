// Endereço: #tela-questao-altura-tema-dica (ex.: #app-figura-a-claro-0)
import { D } from './dados.js';
const X = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
const el = document.querySelector('#conteudo'), LETRAS = ['A', 'B', 'C', 'D', 'E'];
const pontos = Array.from({ length: 8 }, (_, i) => `<span class="${i < 2 ? 'certo' : i === 2 ? 'atual' : ''}"></span>`).join('');

function app(q, dica) {
  el.innerHTML = `<div class="pilha"><div class="questao-topo"><a class="questao-topo__sair" href="#" aria-label="Sair">${X}</a><div class="pontos">${pontos}</div></div>
    <div class="linha linha--entre pequeno suave questao-meta"><span class="questao-hab"><span class="questao-hab__txt">Treino · ${q.prova}</span></span><span class="nowrap">Questão 3 de 8</span></div>
    <section class="card card--questao pilha">${q.corpo}</section><div id="area-feedback" aria-live="polite"></div></div>`;
  el.querySelector('.questao-topo__sair').onclick = (e) => e.preventDefault();
  const bots = [...el.querySelectorAll('.alternativa')];
  const riscar = LETRAS.filter((l) => l !== q.correta).slice(1, 1 + dica);
  bots.filter((b) => riscar.includes(b.dataset.valor)).forEach((b) => { b.disabled = true; b.classList.add('alternativa--riscada'); });
  bots.forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset.valor;
    bots.forEach((x) => { x.disabled = true; if (x.dataset.valor === q.correta) x.classList.add('alternativa--correta'); });
    if (v !== q.correta) b.classList.add('alternativa--errada');
    const area = el.querySelector('#area-feedback');
    area.innerHTML = q.correcao[v]; area.scrollIntoView({ block: 'nearest' });
    area.querySelector('#proxima').onclick = () => app(q, dica);
  }));
}

function painel(d) {
  const q = d.q;
  el.innerHTML = `<h1>Questões</h1><section class="cartao"><article class="questao-professor"><p class="suave">Questão 1 de 40 · ${d.prova} · Difícil</p><p class="enunciado-grande">${q.enunciado}</p>
    <ul class="alternativas alternativas--grande">${q.alternativas.map((a, i) => { const l = LETRAS[i], certa = l === q.correta;
    return `<li class="${certa ? 'certa' : ''}"><strong>${l})</strong> ${a}${certa ? ' <span class="selo-certa">resposta certa</span>' : `<div class="motivo">${q.explicacao_alternativas[l]}</div>`}</li>`; }).join('')}</ul>
    <div class="explicacao"><p><strong>Se acertar:</strong> ${q.explicacao_acerto}</p><p><strong>Se errar:</strong> ${q.explicacao_erro}</p></div></article></section>`;
}

function pintar() {
  const [tela = 'app', qual = 'figura', altura = 'a', tema = 'claro', dica = '0'] = location.hash.slice(1).split('-');
  document.documentElement.dataset.altura = altura;
  const css = tela === 'painel' ? 'painel.css' : `${tema}.css`, folha = document.querySelector('#tema');
  if (folha.getAttribute('href') !== css) folha.setAttribute('href', css);
  if (tela === 'painel') painel(D[qual] ?? D.figura); else app(D[qual] ?? D.figura, Number(dica));
  scrollTo(0, 0);
}
addEventListener('hashchange', pintar); pintar();
