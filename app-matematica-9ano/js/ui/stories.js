// Stories da Início (P3g): fileira de bolinhas no topo e o visor de tela cheia (barrinhas, toque, pausa, teclado).
// A lista vem pronta de js/motor/stories.js; aqui só desenho e comportamento. Cada slide dura 10 s.

import { esc } from './comum.js';
import { iconeStory } from './stories-icones.js';

export const DURACAO_SLIDE = 10000; // ms por slide
const TOQUE_LONGO = 350;            // ms: segurar mais que isso pausa e não avança ao soltar
const ARRASTE_FECHAR = 90;          // px para baixo fecha

const estadoDe = (s) => (s.visto ? 'visto' : s.acao ? 'acao' : 'novo');
const NOME_ESTADO = { visto: 'visto', acao: 'pede ação', novo: 'não visto' };

export const htmlBotoesStories = (lista) => lista.map((s) => `<button type="button" class="story story--${estadoDe(s)}" data-story="${esc(s.id)}"
    aria-label="${esc(`${s.nome}, ${NOME_ESTADO[estadoDe(s)]}`)}"><span class="story__anel"><span class="story__miolo">${
  iconeStory(s.icone, 'story__icone')}</span></span><span class="story__rotulo">${esc(s.rotulo)}</span></button>`).join('');

// A fileira existe sempre (vazia some pelo CSS), para o visor poder trocar só os botões sem perder a rolagem.
export const htmlFileiraStories = (lista) => `<div class="stories" role="list" aria-label="Stories de hoje">${htmlBotoesStories(lista)}</div>`;

const htmlDados = (d) => `<div class="sv__dados">${d.map(([n, t]) => `<div><b>${esc(n)}</b><small>${esc(t)}</small></div>`).join('')}</div>`;

function htmlSlide(s, slide) {
  return `${iconeStory(s.icone, 'sv__glifo')}<h2>${esc(slide.titulo)}</h2>${slide.texto ? `<p>${esc(slide.texto)}</p>` : ''}${
    slide.dados ? htmlDados(slide.dados) : ''}`;
}

// criarVisor({ buscar(id), aoFechar(story, origem), aoAcionar(cta, story), aoDispensar(story) }) → { abrir(id, botaoDeOrigem), fechar(), aberto() }
export function criarVisor({ buscar, aoFechar, aoAcionar, aoDispensar }) {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raiz = null; let story = null; let slide = 0; let progresso = 0; let pausado = false; let relogio = null;
  let ultimo = 0; let origem = null; let inicioToque = 0; let arrasto = false; let yInicial = null;

  const ultimoSlide = () => slide === story.slides.length - 1;
  const barras = () => raiz.querySelectorAll('.sv__barras b');

  function pintarBarras() {
    barras().forEach((b, i) => { b.style.width = `${i < slide ? 100 : i === slide ? Math.min(100, progresso * 100) : 0}%`; });
  }

  function mostrar() {
    const s = story; const d = s.slides[slide];
    raiz.querySelector('.sv__barras').innerHTML = s.slides.map(() => '<i><b></b></i>').join('');
    raiz.querySelector('.sv__sub').textContent = `${slide + 1} de ${s.slides.length}`;
    raiz.querySelector('.sv__corpo').innerHTML = htmlSlide(s, d);
    const aparece = s.cta && ultimoSlide();
    const link = raiz.querySelector('a.sv__cta'); const botao = raiz.querySelector('button.sv__cta');
    link.hidden = !(aparece && s.cta.href);
    botao.hidden = !(aparece && !s.cta.href);
    if (aparece) { link.textContent = s.cta.texto; link.setAttribute('href', s.cta.href || '#'); botao.textContent = s.cta.texto; }
    raiz.querySelector('.sv__depois').hidden = !(s.id === 'instalar' && ultimoSlide());
    progresso = reduz ? 1 : 0;
    pintarBarras();
  }

  function passo() {
    const agora = performance.now();
    const dt = agora - ultimo; ultimo = agora;
    if (pausado || reduz) return;
    progresso += dt / DURACAO_SLIDE;
    if (progresso >= 1) proximo(); else pintarBarras();
  }

  function proximo() { if (ultimoSlide()) fechar(); else { slide += 1; mostrar(); } }
  function anterior() { if (slide > 0) slide -= 1; mostrar(); }

  function fechar() {
    if (!raiz) return;
    clearInterval(relogio);
    removeEventListener('hashchange', fechar);
    document.removeEventListener('keydown', teclado);
    raiz.remove();
    document.body.classList.remove('sv-aberto');
    const s = story; raiz = null; story = null;
    aoFechar(s, origem);
  }

  function teclado(e) {
    if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); proximo(); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); anterior(); return; }
    if (e.key !== 'Tab') return;
    const itens = [...raiz.querySelectorAll('button:not([hidden]), a[href]:not([hidden])')];
    const i = itens.indexOf(document.activeElement);
    const alvo = e.shiftKey ? (i <= 0 ? itens.at(-1) : itens[i - 1]) : (i === itens.length - 1 ? itens[0] : itens[i + 1]);
    e.preventDefault();
    alvo.focus();
  }

  function ligarToques() {
    for (const lado of raiz.querySelectorAll('.sv__lado')) {
      lado.addEventListener('pointerdown', () => { pausado = true; inicioToque = performance.now(); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) lado.addEventListener(ev, () => { pausado = false; });
      lado.addEventListener('click', () => {
        if (arrasto || performance.now() - inicioToque > TOQUE_LONGO) return;
        if (lado.dataset.lado === 'direita') proximo(); else anterior();
      });
    }
    raiz.addEventListener('pointerdown', (e) => { arrasto = false; yInicial = e.clientY; });
    raiz.addEventListener('pointerup', (e) => {
      const dy = e.clientY - yInicial;
      if (dy > ARRASTE_FECHAR) { arrasto = true; fechar(); } else if (Math.abs(dy) > 20) arrasto = true;
    });
    raiz.querySelector('.sv__fechar').addEventListener('click', fechar);
    raiz.querySelector('a.sv__cta').addEventListener('click', fechar); // o link segue o seu caminho
    raiz.querySelector('button.sv__cta').addEventListener('click', () => { const s = story; fechar(); aoAcionar(s.cta, s); });
    raiz.querySelector('.sv__depois').addEventListener('click', () => { const s = story; aoDispensar(s); fechar(); });
  }

  function abrir(id, de) {
    story = buscar(id);
    if (!story || raiz) return;
    origem = de || null; slide = 0; pausado = false; arrasto = false;
    raiz = document.createElement('div');
    raiz.className = `sv sv--${story.cor}`;
    raiz.setAttribute('role', 'dialog');
    raiz.setAttribute('aria-modal', 'true');
    raiz.setAttribute('aria-label', story.nome);
    raiz.innerHTML = `<div class="sv__barras"></div>
      <div class="sv__cab"><span class="story__anel story__anel--${story.acao ? 'acao' : 'novo'}"><span class="story__miolo">${
  iconeStory(story.icone, 'story__icone')}</span></span><span><b>${esc(story.nome)}</b><small class="sv__sub"></small></span>
        <button type="button" class="sv__fechar" aria-label="Fechar">&times;</button></div>
      <div class="sv__corpo"></div>
      <a class="sv__cta" hidden></a><button type="button" class="sv__cta" hidden></button>
      <button type="button" class="sv__depois" hidden>Agora não</button>
      <p class="sv__dica" aria-hidden="true">direita avança · esquerda volta · segure para pausar · deslize para baixo fecha</p>
      <button type="button" class="sv__lado sv__lado--esq" data-lado="esquerda" aria-label="Slide anterior"></button>
      <button type="button" class="sv__lado sv__lado--dir" data-lado="direita" aria-label="Próximo slide"></button>`;
    document.body.append(raiz);
    document.body.classList.add('sv-aberto');
    ligarToques();
    document.addEventListener('keydown', teclado);
    addEventListener('hashchange', fechar);
    mostrar();
    raiz.querySelector('.sv__fechar').focus();
    ultimo = performance.now();
    relogio = setInterval(passo, 100);
  }

  return { abrir, fechar, aberto: () => !!raiz };
}
