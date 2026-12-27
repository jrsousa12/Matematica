// Desafio do bimestre (P6d, prévia aprovada em materiais/pranchas-p6/): tela de abertura de cada tentativa
// (#/desafio/D-XXXX-XXXX) e cartão dourado de Praticar > Simulado. Regras em motor/sessao-desafio.js.

import { situacaoDesafio, iniciarTentativa, desafiosAbertos, guardarDesafio } from '../motor/sessao-desafio.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { esc, toast, NOME_BIMESTRE } from './comum.js';

export const dataCurta = (iso) => (iso ? iso.slice(5).split('-').reverse().join('/') : '');
const pct = (x) => `${Math.round(x * 100)}%`;
const sv = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const TROFEU = sv('M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8');
const IC = {
  lista: sv('M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1'),
  alvo: sv('M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6'),
  repete: sv('M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5'),
  cal: sv('M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M4 10h16M9 3v4M15 3v4')
};

// Bolinhas das 3 tentativas: feita (com a nota boa ou não), a de agora e as que faltam.
export function htmlTentativas(tentativas, agora = null, texto = '') {
  const bolas = [1, 2, 3].map((n) => {
    const t = tentativas[n - 1];
    const classe = t ? (t.acertos / t.total >= 0.8 ? 'ok' : 'feita') : n === agora ? 'agora' : '';
    return `<i class="${classe}">${n}</i>`;
  }).join('');
  return `<div class="desafio-tent" role="img" aria-label="${tentativas.length} de 3 tentativas feitas">${bolas}${texto ? `<span>${texto}</span>` : ''}</div>`;
}

// Cartão de Praticar > Simulado para cada desafio que ainda dá para tentar (decisão 4 A: também vira story na Início).
export async function cartoesDesafio() {
  const lista = await desafiosAbertos();
  return lista.map((d) => `<section class="card desafio-cartao pilha-sm" data-desafio="${esc(d.codigo)}">
    <span class="rotulo desafio-cartao__rot">${TROFEU} Desafio do ${NOME_BIMESTRE[d.bimestre]}</span>
    <p class="pequeno">${d.feitas ? `Melhor nota até agora: <strong>${pct(d.melhor)}</strong>. ` : ''}Precisa de 80%.${d.fim ? ` Vale até ${dataCurta(d.fim)}.` : ''}</p>
    ${htmlTentativas(d.tentativas, d.tentativa, `${d.feitas} de 3 feitas`)}
    <a class="botao" href="#/desafio/${esc(d.codigo)}">Fazer a tentativa ${d.tentativa}</a>
  </section>`).join('');
}

const regra = (ic, html) => `<li>${IC[ic]}<span>${html}</span></li>`;
const voltar = '<a class="botao botao--secundario botao--voltar" href="#/praticar/simulado">Voltar ao Simulado</a>';

function corpoPode(s, par) {
  const n = s.quantidade;
  const meta = Math.ceil(n * 0.8);
  return `${par ? `<div class="desafio-par">${par}</div>` : ''}
    <h1>Desafio do ${NOME_BIMESTRE[s.bimestre]}</h1>
    <p class="suave">Tentativa ${s.tentativa} de 3</p>
    <ul class="desafio-regras">
      ${regra('lista', `<strong>${n} questões</strong>, o resultado sai no fim`)}
      ${regra('alvo', `Acerte <strong>${meta} ou mais</strong> (80%) para vencer`)}
      ${regra('repete', 'Até <strong>3 tentativas</strong>, com questões novas em cada')}
      ${s.fim ? regra('cal', `Vale até <strong>${dataCurta(s.fim)}</strong>, dia da prova`) : ''}
    </ul>
    ${s.tentativas.length ? htmlTentativas(s.tentativas, s.tentativa, `melhor nota: ${pct(s.melhor)}`) : ''}
    <button class="botao" id="comecar-desafio">${s.emAndamento ? 'Continuar' : 'Começar'} a tentativa ${s.tentativa}</button>
    ${voltar}`;
}

function corpoFechado(s) {
  const v = s.vitoria;
  const textos = {
    venceu: ['Desafio vencido!', `Você fez ${v?.acertos} de ${v?.total} em ${dataCurta(v?.dia)}. O tatu-bola fica com você${s.fim ? ` até ${dataCurta(s.fim)}` : ''}.`],
    acabou: ['Fim das tentativas', `As 3 tentativas acabaram. Sua melhor nota: ${pct(s.melhor)}.`],
    prazo: ['Este desafio terminou', s.fim ? `Ele valia até ${dataCurta(s.fim)}.` : 'Ele não vale mais.'],
    ocupado: ['Termine a sessão aberta', 'Você tem uma sessão em andamento. Termine-a para fazer o desafio.']
  }[s.estado];
  return `<h1>${textos[0]}</h1><p class="suave">${textos[1]}</p>
    ${s.tentativas.length ? htmlTentativas(s.tentativas) : ''}
    ${s.estado === 'ocupado' ? '<a class="botao" href="#/pratica">Continuar a sessão</a>' : ''}${voltar}`;
}

export async function render(container, params, { navegar }) {
  const s = await situacaoDesafio(decodeURIComponent(params[0] || ''));
  if (s.erro) {
    container.innerHTML = `<div class="pilha tela-ceu centro"><h1>Código não reconhecido</h1><p class="suave">${s.erro}</p>${voltar}</div>`;
    return;
  }
  // Código digitado já fica guardado: a bolinha do Simulado lembra o aluno mesmo sem ele começar.
  if (s.estado === 'pode' || s.estado === 'ocupado') await guardarDesafio(s.codigo);
  const pose = s.estado === 'pode' || s.estado === 'venceu' ? 'par' : 'pensando';
  const desenho = htmlMascote(await carregarPose(pose), 'mascote--respira');
  container.innerHTML = `<div class="pilha tela-ceu centro desafio-tela" data-estado="${s.estado}">
    ${s.estado === 'pode' ? corpoPode(s, desenho) : `<div class="desafio-par">${desenho}</div>${corpoFechado(s)}`}</div>`;
  container.querySelector('#comecar-desafio')?.addEventListener('click', async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    const r = await iniciarTentativa(s.codigo);
    if (r.erro) { toast(r.erro, 7000); b.disabled = false; return; }
    navegar('pratica');
  });
}
