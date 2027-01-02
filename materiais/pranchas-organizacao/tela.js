// Celular da prévia: mostra as telas guardadas em telas.json e responde aos toques. modo: 'antes' ou 'depois'.
const $ = (s) => document.querySelector(s);
const PAI = { album: 'colecao', cartas: 'colecao', trofeus: 'colecao', selos: 'colecao', conquistas: 'colecao', acessorios: 'colecao', colecao: 'perfil', simulado: 'praticar' };
const DUPLAS = ['praticar', 'perfil', 'resultado'];
let dados, icones, modo = 'depois', atual = 'praticar', espera = [];

function aviso(texto) {
  $('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = texto;
  document.body.append(t); setTimeout(() => t.remove(), 2600);
}
function mostrar(nome) {
  espera.forEach(clearTimeout); espera = [];
  $('.modal-fundo')?.remove();
  atual = nome;
  const t = dados.telas[DUPLAS.includes(nome) && modo === 'antes' ? `${nome}-antes` : nome];
  $('#conteudo').innerHTML = t.html.replace(/src="(icons\/[^"]+)"/g, (_, a) => `src="${icones[a] || a}"`);
  $('#titulo').textContent = t.titulo;
  const pai = modo === 'antes' && PAI[nome] === 'colecao' ? 'perfil' : PAI[nome];
  $('#topo-voltar').hidden = !pai; $('#topo-voltar').href = `#/${pai}`; $('#topo-voltar').innerHTML = dados.casca.voltar;
  const fim = nome === 'resultado';
  document.body.classList.toggle('sem-barra', fim); $('#barra').hidden = fim;
  document.querySelectorAll('.barra-inferior a').forEach((a) => { const sim = a.dataset.aba === (PAI[pai] || pai || nome);
    a.classList.toggle('ativa', sim); if (sim) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (nome === 'simulado' && modo === 'depois') $('#form-simulado')?.closest('section').remove();
  scrollTo(0, 0);
  if (fim) passos();
  parent.postMessage({ mostrou: nome }, '*');
}
// Como no app: as partes do Resultado chegam uma por vez; um toque mostra todas.
function passos() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const partes = [...document.querySelectorAll('.tela-ceu > *')].slice(1);
  partes.forEach((p, i) => { p.classList.add('recompensa--espera');
    espera.push(setTimeout(() => { p.classList.remove('recompensa--espera');
      const b = p.getBoundingClientRect(); if (b.bottom + 20 > innerHeight) scrollBy({ top: Math.min(b.bottom + 20 - innerHeight, b.top - 72), behavior: 'smooth' }); }, 700 + i * 1430)); });
}
const pular = () => { if (!espera.length) return; espera.forEach(clearTimeout); espera = []; document.querySelectorAll('.recompensa--espera').forEach((e) => e.classList.remove('recompensa--espera')); };
addEventListener('pointerdown', pular); addEventListener('wheel', pular, { passive: true });

const DESTINO = { S: 'abre o simulado do professor.', D: 'abre o desafio do bimestre.', R: 'abre a revisão que o professor montou.' };
function abrirCodigo() {
  const f = document.createElement('div'); f.className = 'modal-fundo';
  f.innerHTML = `<div class="modal pilha" role="dialog" aria-modal="true" aria-labelledby="t-cod"><h2 id="t-cod">Tenho um código</h2>
    <form class="pilha-sm" novalidate><p class="pequeno suave">Digite o código que o professor passou. O app descobre sozinho o que abrir.</p>
    <div class="campo campo-codigo"><label for="cod">Código</label><input id="cod" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="S-7QK2-M9PA"><span class="erro-campo" role="alert"></span></div>
    <button class="botao" type="submit">Usar código</button><button class="botao botao--fantasma" type="button" data-f>Fechar</button></form></div>`;
  document.body.append(f);
  const fechar = () => f.remove();
  f.addEventListener('click', (e) => { if (e.target === f || e.target.closest('[data-f]')) fechar(); });
  f.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
  f.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const letra = /^\s*([SDRT])\s*-?\s*\w/i.exec(f.querySelector('input').value)?.[1].toUpperCase();
    if (!letra) { f.querySelector('.erro-campo').textContent = 'Código não reconhecido. Confira as letras e os números com o professor.'; return; }
    fechar(); aviso(letra === 'T' ? 'Código aplicado.' : `No app: ${DESTINO[letra]}`);
  });
  f.querySelector('input').focus();
}
document.addEventListener('submit', (e) => { e.preventDefault(); });
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-abrir-codigo]')) { abrirCodigo(); return; }
  const a = e.target.closest('a[href]'); if (!a) return;
  e.preventDefault();
  const rota = a.getAttribute('href').replace(/^#\/?/, '');
  const nome = rota === 'praticar/simulado' ? 'simulado' : rota.split('/')[0];
  if (dados.telas[nome] || DUPLAS.includes(nome)) mostrar(nome); else aviso('Esta tela continua como é hoje.');
});
addEventListener('message', ({ data, source }) => {
  if (source !== parent || !dados) return;
  if (data.modo) modo = data.modo === 'antes' ? 'antes' : 'depois';
  if (data.tela) mostrar(data.tela);
  if (data.codigo) abrirCodigo();
});
const ler = (f) => fetch(f).then((r) => r.json());
Promise.all([ler('telas.json'), ler('icones.json')]).then(([[d], [i]]) => {
  dados = d; icones = i;
  for (const [k, v] of Object.entries(d.casca.attrs)) document.documentElement.setAttribute(k, v);
  $('#barra').innerHTML = d.casca.nav; $('#moedas').innerHTML = d.casca.moedas;
  mostrar(atual);
  parent.postMessage({ pronto: true }, '*');
});
