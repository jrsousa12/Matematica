// Baú das missões (P5d, prévia aprovada em materiais/pranchas-p5/): tela cheia com o baú fechado; ao tocar ele treme,
// abre, toca o som e vibra e mostra o prêmio. Baú grande: astronauta comemorando, já vestido se o prêmio for um acessório. O prêmio já foi gravado ao montar
// a tela (db/bau-repo.js), então fechar antes de tocar não perde nada. Decisão 3 A: o pequeno aparece no fim da
// missão da trilha, antes do Resultado; o grande quando a 3ª missão fecha (fora das questões, para não cortar a sessão).

import { esc, formatarNumero } from './comum.js';
import { ICONES } from './icones.js';
import { tocarSe } from './som.js';
import { confete } from './festa.js';
import { carregarAcessorio, carregarPose, htmlMascote, vestirDeNovo } from './mascote.js';
import { acessorio, arquivoAcessorio } from '../motor/acessorios.js';
import { gravarAparencia, lerAparencia } from '../db/aparencia.js';
import { abrirProximoBau, bausPendentes } from '../db/bau-repo.js';
import { carregarCartas } from '../util/extras.js';
import { avisarConquistas } from './conquista-aviso.js';

// Desenho do baú (cores em tokens.css, --bau-*). A tampa gira no CSS quando a tela ganha a classe "bau--aberto".
export const svgBau = (classe) => `<svg class="bau-svg ${classe}" viewBox="0 0 120 108" aria-hidden="true">
  <g class="bau-svg__luz"><path d="M60 50 30 0h20zM60 50 72 0h18zM60 50l50-40 8 14zM60 50 2 22l8-14z"/></g>
  <rect class="bau-svg__corpo" x="10" y="50" width="100" height="52" rx="8"/>
  <rect class="bau-svg__sombra" x="10" y="50" width="100" height="12"/>
  <rect class="bau-svg__metal" x="52" y="50" width="16" height="52"/>
  <g class="bau-svg__tampa"><path class="bau-svg__tampa-madeira" d="M10 52V40q0-18 20-18h60q20 0 20 18v12z"/>
    <path class="bau-svg__brilho" d="M18 34q6-6 18-6"/><rect class="bau-svg__metal" x="52" y="22" width="16" height="30"/></g>
  <rect class="bau-svg__metal" x="50" y="48" width="20" height="18" rx="4"/><circle class="bau-svg__fecho" cx="60" cy="57" r="3"/></svg>`;

const TEXTO = {
  pequeno: { titulo: 'Baú pequeno!', sub: 'Missão da trilha feita. Toque para abrir.', ganhou: 'Você ganhou' },
  grande: { titulo: 'Baú grande!', sub: 'As missões de hoje estão feitas. Toque para abrir.', ganhou: 'Que dia!' }
};

let desenhoCarta; // os desenhos das cartas só são lidos quando há baú
const lerDesenhos = async () => { ({ desenhoCarta } = await import('./cartas-svg.js')); };

function htmlItens(p) {
  const moedas = `<div class="bau-item">${ICONES.moeda}<b>+${formatarNumero(p.moedas)}</b><small>moedas</small></div>`;
  if (p.item?.tipo === 'escudo') return `${moedas}<div class="bau-item">${ICONES.escudo}<b>Escudo</b><small>protege a sequência</small></div>`;
  if (p.item?.carta) {
    const c = p.item.carta;
    return `${moedas}<div class="bau-item bau-item--carta">${desenhoCarta(c, 'vibrante', 96)}<b>Carta nova</b><small>${esc(c.nome)}</small></div>`;
  }
  if (p.item?.tipo === 'acessorio') {
    return `${moedas}<div class="bau-item bau-item--acessorio"><img src="${arquivoAcessorio(p.item.id)}" alt="" width="66" height="66">
      <b>${acessorio(p.item.id).nome}</b><small>acessório novo</small></div>`;
  }
  return moedas;
}

// Astronauta do baú grande. Com acessório, ele já aparece vestido com o prêmio (a escolha só muda em "Usar agora").
async function htmlAstro(novo) {
  await carregarAcessorio(novo);
  const aparencia = novo ? { ...lerAparencia(), acessorio: novo } : lerAparencia();
  return htmlMascote(await carregarPose('comemorando'), 'mascote--bau', aparencia);
}

// Monta a tela de um prêmio já sorteado. Devolve uma promessa que termina quando o aluno fecha.
export async function telaBau(p) {
  if (p.item?.carta) await lerDesenhos();
  const t = TEXTO[p.tipo];
  const novo = p.item?.tipo === 'acessorio' ? p.item.id : null;
  const astro = p.tipo === 'grande' ? await htmlAstro(novo) : '';
  const troca = p.trocado ? '<p class="pequeno">O prêmio sorteado você já tinha: virou moedas.</p>' : '';
  const colecao = p.item?.carta ? '<a class="bau-link" href="#/cartas" data-fechar-bau>Ver na coleção</a>' : '';
  const tela = document.createElement('div');
  tela.className = `bau-tela bau-tela--${p.tipo}${novo ? ' bau-tela--acessorio' : ''}`;
  tela.innerHTML = `<div class="bau-cena" role="dialog" aria-modal="true" aria-labelledby="bau-titulo">
    <div class="bau-fechado"><h2 id="bau-titulo">${t.titulo}</h2><p>${t.sub}</p></div>
    <button type="button" class="bau-botao" aria-label="Abrir o baú">${svgBau('bau-grande')}</button>
    <div class="bau-premio" aria-live="polite">${astro}<h2>${t.ganhou}</h2><div class="bau-itens">${htmlItens(p)}</div>${troca}
      ${novo ? `<button type="button" class="botao" data-fechar-bau data-usar>Usar agora</button>
        <button type="button" class="bau-link" data-fechar-bau>Continuar sem usar</button>` : '<button type="button" class="botao" data-fechar-bau>Continuar</button>'}${colecao}</div></div>`;
  document.body.appendChild(tela);
  const botao = tela.querySelector('.bau-botao');
  botao.focus();
  return new Promise((resolver) => {
    let aberto = false;
    const fechar = () => { document.removeEventListener('keydown', tecla); tela.remove(); resolver(p); };
    const tecla = (e) => { if (e.key === 'Escape') fechar(); };
    const abrir = () => {
      if (aberto) return;
      aberto = true;
      botao.classList.add('bau-botao--treme');
      setTimeout(() => {
        tela.classList.add('bau--aberto');
        botao.setAttribute('aria-hidden', 'true');
        botao.tabIndex = -1;
        tocarSe(null, 'bau');
        confete();
        tela.querySelector('.bau-premio .botao').focus();
      }, 450);
    };
    tocarSe(null, 'missao'); // missão cumprida: o baú acabou de chegar
    botao.addEventListener('click', abrir);
    tela.addEventListener('click', (e) => {
      if (!e.target.closest('[data-fechar-bau]')) return;
      fechar();
      if (!e.target.closest('[data-usar]')) return;
      gravarAparencia({ ...lerAparencia(), acessorio: novo });
      vestirDeNovo(); // o astronauta que ficou por baixo do baú já aparece com ele
    });
    document.addEventListener('keydown', tecla);
  });
}

// Abre, um depois do outro, os baús que estão esperando. Nunca abre duas filas ao mesmo tempo.
let ocupado = false;
export async function mostrarBausPendentes() {
  if (ocupado || document.querySelector('.bau-tela')) return 0;
  ocupado = true;
  let abertos = 0;
  try {
    if (!(await bausPendentes()).length) return 0;
    await lerDesenhos(); // antes de abrir: sem o desenho, o prêmio continua esperando
    const cartas = await carregarCartas();
    for (let p = await abrirProximoBau(cartas); p; p = await abrirProximoBau(cartas)) {
      abertos += 1;
      await telaBau(p);
    }
    await avisarConquistas(); // a carta do baú pode completar a coleção
  } catch (e) {
    // O baú é um extra: se o banco falhar, o app segue sem ele.
  } finally {
    ocupado = false;
  }
  return abertos;
}
