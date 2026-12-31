// Endereço: #tela-tema-caminho-conta-qual-erro (ex.: #conta-claro-a-pe-soma-1)
import { D } from './dados.js';
import { CONTAS, DEGRAUS } from './contas.js';
const X = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
const TECLAS = ['7', '8', '9', 'apagar', '4', '5', '6', '−', '1', '2', '3', ',', '0', '/'];
const AGORA = 3; // degrau de hoje na prévia
let e = {}, notas = [], sonda = false; // sonda = primeira vez: aparece o botão Pular
const ordem = Object.keys(CONTAS);
const astro = (p, c = '') => `<span class="mascote ${c}" style="position:static;display:block">${D.astro[p]}</span>`;
const topo = (t) => `<header class="app-topo"><span class="app-topo__titulo">${t}</span></header>`;
const ir = (tela) => { location.hash = [tela, e.tema, e.caminho, e.conta, e.qual, 0].join('-'); };
const bloco = (ic, t, s, extra = '') => `<a class="card bloco-aba" href="#" ${extra}><span class="bloco-aba__icone">${ic}</span><span class="bloco-aba__texto"><span class="bloco-aba__titulo">${t}</span><span class="pequeno suave">${s}</span></span></a>`;
const icContas = '<svg class="ilustra" viewBox="0 0 48 48" aria-hidden="true"><g stroke="var(--ic-contorno)" stroke-width="1.2"><rect x="5" y="5" width="18" height="18" rx="5" fill="var(--ic-amarelo)"/><rect x="25" y="5" width="18" height="18" rx="5" fill="var(--ic-ciano)"/><rect x="5" y="25" width="18" height="18" rx="5" fill="var(--ic-coral)"/><rect x="25" y="25" width="18" height="18" rx="5" fill="var(--ic-verde)"/></g><path d="M14 9.500v9M9.500 14h9M29.500 14h9M10.800 30.800l6.400 6.400M17.200 30.800l-6.400 6.400M29.500 34h9M34 29.800v.1M34 38.200v.1" stroke="var(--ic-contorno)" stroke-width="2.6" stroke-linecap="round"/></svg>';
const missao = (t, n, pct, ic, ok, botao = '') => `<li class="missao-linha${ok ? ' missao-linha--ok' : ''}"><span class="missao-linha__ico">${ic}</span><span class="missao-linha__c"><b>${t}</b><span class="missao-barra"><span style="width:${pct}%"></span></span><span class="missao-linha__n">${n}</span></span>${botao}</li>`;
const sit = (i) => (i + 1 < AGORA ? 'ok' : i + 1 === AGORA ? 'agora' : 'falta');
const legenda = (i) => ({ ok: 'Feito', agora: 'Você está aqui', falta: '' }[sit(i)]);

const TELAS = {
  missoes: () => `${topo('Matemática 9º Ano')}<main id="conteudo"></main>${D.barra}<div class="folha-no"><div class="folha-no__fundo"></div><section class="folha-no__janela pilha-sm folha-missoes">
    <div class="linha linha--entre"><h2>Missões de hoje</h2><button class="folha-no__fechar" aria-label="Fechar">×</button></div>
    <ul class="missoes-lista">${missao('Fazer 1 missão da trilha', 'Feita', 100, D.certo, true)}
    ${missao('Fazer as 10 contas do dia', '0 de 10', 0, icContas, false, '<button class="botao botao--compacto missao-ir" data-ir="caminho">Ir</button>')}
    ${missao('Estudar 1 lição', '0 de 1', 0, D.livro, false, '<button class="botao botao--compacto missao-ir">Ir</button>')}</ul>
    <div class="missoes-grande">${D.bau}<p><b>Baú grande</b>Feche as 3 missões para abrir: moedas e sempre um prêmio.</p></div></section></div>`,
  praticar: () => `${topo('Praticar')}<main id="conteudo"><div class="pilha aba-blocos">
    ${bloco(icContas, 'Contas do dia', '10 contas, uns 5 minutos', 'data-ir="caminho"')}
    ${bloco(D.ic.erros, 'Revise seus erros (3)', 'Refaça as que você errou, com a explicação.')}
    ${bloco(D.ic.raio, 'Treino relâmpago', '60 segundos, valendo recorde')}
    <div class="blocos-dupla">${bloco(D.ic.jogo, 'Jogos', 'Partidas rápidas que valem moedas')}${bloco(D.ic.cartoes, 'Flashcards', 'Cartões de virar')}</div></div></main>${D.barra}`,
  comeco: () => `${topo('Contas do dia')}<main id="conteudo"><div class="pilha">${astro('acenando', 'ct-heroi')}
    <section class="card pilha"><h2 class="ct-centro">Vamos achar o seu ponto de partida</h2>
    <ul class="ct-lista"><li><b>1</b><span>Você faz até 12 contas, da mais simples à mais difícil.</span></li><li><b>2</b><span>Não sabe uma? Toque em “Pular”. Não vale nota.</span></li><li><b>3</b><span>O app começa o seu treino no lugar certo.</span></li></ul>
    <button class="botao" data-ir="conta">Começar</button></section></div></main>${D.barra}`,
  caminho: () => {
    const y = (i) => 890 - i * 92, dir = (i) => i % 2 === 1;
    const x = (i) => (dir(i) ? 60 : 40);
    const nos = DEGRAUS.map((t, i) => `<div class="ct-no ${sit(i)} ${dir(i) ? '' : 'esq'}" style="top:${y(i)}px;${dir(i) ? 'left' : 'right'}:calc(60% - ${sit(i) === 'agora' ? 35 : 28}px)"><i>${i + 1}</i><span><b>${t}</b><small>${legenda(i)}</small></span></div>`).join('');
    const fios = DEGRAUS.slice(1).map((_, i) => `<line x1="${x(i)}%" y1="${y(i)}" x2="${x(i + 1)}%" y2="${y(i + 1)}" stroke="${i + 1 < AGORA ? '#ffd23f' : '#6a74ad'}" stroke-width="3" ${i + 1 < AGORA ? '' : 'stroke-dasharray="2 9" stroke-linecap="round"'}/>`).join('');
    const lista = DEGRAUS.map((t, i) => `<div class="card ct-linha ${sit(i)}"><i>${i + 1}</i><span><b>${t}</b><span class="pequeno suave">${legenda(i) || 'Falta chegar'}</span></span>${sit(i) === 'ok' ? `<span style="width:26px;color:var(--cor-sucesso)">${D.certo}</span>` : ''}</div>`).join('');
    return `${topo('Contas do dia')}<main id="conteudo"><div class="pilha">
      <section class="card ct-fala">${astro('apontando')}<p><b>Hoje: ${DEGRAUS[AGORA - 1].toLowerCase()}</b><br>Acerte 8 de 10 em 2 dias e suba para o próximo.</p></section>
      ${e.caminho === 'b' ? `<div class="ct-linhas">${lista}</div>` : `<div class="ct-ceu"><svg>${fios}</svg>${nos}</div>`}
      <div class="ct-fixo"><button class="botao" data-ir="conta">Fazer as 10 contas</button></div></div></main>${D.barra}`;
  },
  conta: () => {
    const c = CONTAS[e.qual];
    const pontos = Array.from({ length: 10 }, (_, i) => `<span class="${i < notas.length ? (notas[i] ? 'certo' : 'errado') : i === notas.length ? 'atual' : ''}"></span>`).join('');
    return `<main id="conteudo"><div class="pilha"><div class="questao-topo"><a class="questao-topo__sair" href="#" data-ir="caminho" aria-label="Sair e continuar depois">${X}</a><div class="pontos">${pontos}</div></div>
      <section class="card card--questao"><div class="ct-conta">${e.conta === 'pe' && c.arm ? c.arm : `<span>${c.frente}</span>`}</div>
      <div class="digitada pilha-sm"><input id="digitado" class="visor" inputmode="none" autocomplete="off" placeholder="Sua resposta" aria-label="Sua resposta">
      <div class="teclado">${TECLAS.map((t) => `<button type="button" class="tecla tecla--${t === 'apagar' ? 'apagar' : t === '0' || t === '/' ? 'larga' : 'num'}" data-tecla="${t}">${t === 'apagar' ? 'Apagar' : t}</button>`).join('')}</div>
      <button class="botao" id="conferir">Conferir</button>${sonda ? '<button class="botao botao--fantasma" id="pular">Pular</button>' : ''}</div></section><div id="correcao" aria-live="polite"></div></div></main>`;
  },
  fim: () => `<main id="conteudo" class="tela-ceu"><div class="pilha">${astro('feliz', 'ct-heroi')}<section class="card pilha"><p class="ct-placar">8 de 10</p><h2 class="ct-centro">Falta 1 dia para subir</h2>
    <div class="ct-dias"><span class="ok"><b>8</b>Hoje</span><span><b>?</b>Próximo dia</span></div>
    <p class="suave ct-centro">+10 moedas. As contas mudam todo dia.</p></section>
    <section class="card pilha-sm"><h3>Estas voltam amanhã</h3><div class="ct-refaz"><span>24 × 13</span><span>7 × 8</span></div></section>
    <button class="botao" data-ir="missoes">Continuar</button></div></main>`,
  subiu: () => `<main id="conteudo" class="tela-ceu"><div class="pilha">${astro('pulando', 'ct-heroi')}<section class="card pilha ct-centro"><h2>Você subiu para o degrau 4</h2>
    <div class="ct-dias"><span class="ok"><b>8</b>Ontem</span><span class="ok"><b>9</b>Hoje</span></div>
    <p>Multiplicar está feito. Agora vem <b>dividir</b>, e a multiplicação ajuda bastante.</p>
    <p class="suave">Algumas contas de multiplicar ainda aparecem, para você não esquecer.</p></section>
    <button class="botao" data-ir="caminho">Ver o caminho</button></div></main>`,
};
const limpo = (t) => t.replaceAll('−', '-').replace(/\s/g, '').replace('.', ',');

function corrigir(texto) {
  const c = CONTAS[e.qual], r = limpo(texto);
  if (!r) return;
  const certo = r === c.certa, reconhecido = r === c.erro;
  notas.push(certo);
  document.querySelectorAll('.tecla,#conferir').forEach((b) => { b.disabled = true; });
  document.querySelector('.pontos').children[notas.length - 1].className = certo ? 'certo' : 'errado';
  document.querySelector('#conferir').hidden = true; document.querySelector('#pular')?.remove(); document.querySelector('.teclado').hidden = true; document.querySelector('.teclado').style.display = 'none';
  const campo = document.querySelector('#digitado'); campo.readOnly = true; campo.classList.add(certo ? 'visor--certo' : 'visor--errado');
  const passos = `<ol>${c.passos.map((p) => `<li>${p}</li>`).join('')}</ol>`;
  const mostra = c.exp ? `<div class="ct-exp">${c.exp}${passos}</div>` : `<div class="ct-exp-so">${passos}</div>`;
  document.querySelector('#correcao').innerHTML = `<div class="gaveta pilha"><div class="feedback feedback--${certo ? 'acerto' : 'erro'}"><div class="feedback__titulo"><span class="feedback__selo">${certo ? D.certo : X}</span><span class="feedback__texto">${certo ? 'Correto!' : reconhecido ? c.titulo : 'Ainda não'}</span></div>
    ${certo ? `<p>${c.frente} = ${c.certa.replace('-', '−')}</p>` : `<p>A resposta é <b>${c.certa.replace('-', '−')}</b>. Veja:</p>${mostra}`}</div><button class="botao" id="proxima">${notas.length >= 10 ? 'Ver o resultado' : 'Próxima conta'}</button></div>`;
  document.querySelector('#proxima').onclick = proxima;
  document.querySelector('#proxima').scrollIntoView({ block: 'end' });
}

function proxima() {
    if (notas.length >= 10) { const fim = sonda ? 'caminho' : 'fim'; notas = []; ir(fim); return; }
    e.qual = ordem[(ordem.indexOf(e.qual) + 1) % ordem.length]; e.erro = '0'; history.replaceState(null, '', `#${[e.tela, e.tema, e.caminho, e.conta, e.qual, 0].join('-')}`); desenhar();
}

function desenhar() {
  if (e.tela === 'conta' && e.erro !== '0') notas = [true, true, true];
  document.body.className = ['conta', 'fim', 'subiu'].includes(e.tela) ? 'sem-barra' : '';
  document.body.innerHTML = TELAS[e.tela]();
  scrollTo(0, 0);
  if (e.tela === 'caminho' && e.caminho !== 'b') scrollTo(0, document.body.scrollHeight);
  const campo = document.querySelector('#digitado');
  if (campo) {
    document.querySelectorAll('[data-tecla]').forEach((b) => { b.onclick = () => { campo.value = b.dataset.tecla === 'apagar' ? campo.value.slice(0, -1) : campo.value + b.dataset.tecla; }; });
    document.querySelector('#conferir').onclick = () => corrigir(campo.value);
    const pular = document.querySelector('#pular');
    if (pular) pular.onclick = () => { notas.push(false); proxima(); };
    campo.onkeydown = (ev) => { if (ev.key === 'Enter') corrigir(campo.value); };
    if (e.erro !== '0' && e.erro) { const v = e.erro === '1' ? CONTAS[e.qual].erro : CONTAS[e.qual].certa; campo.value = v.replace('-', '−'); corrigir(v); }
  }
  parent.postMessage({ ...e }, '*');
}
function abrir() {
  const [tela = 'missoes', tema = 'claro', caminho = 'a', conta = 'pe', qual = 'soma', erro = '0'] = location.hash.slice(1).split('-');
  if (tela !== 'conta') { notas = []; sonda = tela === 'comeco'; }
  e = { tela: TELAS[tela] ? tela : 'missoes', tema, caminho, conta, qual: CONTAS[qual] ? qual : 'soma', erro };
  const folha = document.getElementById('tema'), arq = `${tema === 'escuro' ? 'escuro' : 'claro'}.css`;
  if (!folha.href.endsWith(arq)) folha.href = arq;
  desenhar();
}
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-ir]'); if (ev.target.closest('a')) ev.preventDefault(); if (b) ir(b.dataset.ir); });
addEventListener('hashchange', abrir); abrir();
