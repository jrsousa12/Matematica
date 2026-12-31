// Contas do dia (A3): uma conta por vez, resposta digitada e correção na hora com a conta resolvida. Sem relógio.
// #/fazer-contas mostra a conta da vez; #/fazer-contas/fim, o resultado do dia (contas-fim.js).
import { abrirRodada, contaDaVez, obterContas, responderConta } from '../db/contas-repo.js';
import { contarMissao } from '../db/missoes-repo.js';
import { digitada, ligarQuestao, marcarCorrecao } from './questao-ui.js';
import { htmlConta, htmlResolvida, comFracoes } from './contas-desenho.js';
import { renderFim } from './contas-fim.js';
import { toast, esc } from './comum.js';
import { tocarSe } from './som.js';
import { ICONES } from './icones.js';
import { enviarDepois } from '../nuvem/envio.js';

const NUMERICA = { tipo: 'numerica' };
const X = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';

function htmlTopo(rodada) {
  const n = rodada.respostas.length, sondagem = rodada.tipo === 'sondagem';
  // Na sondagem não se sabe quantas faltam: em vez dos pontos, só a contagem
  const pontos = sondagem ? '' : `<div class="pontos" aria-hidden="true">${rodada.ids.map((_, i) => `<span class="${i < n ? (rodada.respostas[i].certa ? 'certo' : 'errado') : i === n ? 'atual' : ''}"></span>`).join('')}</div>`;
  return `<div class="questao-topo"><a class="questao-topo__sair" id="sair" href="#/contas" aria-label="Sair e continuar depois" title="Sair e continuar depois">${X}</a>${pontos}</div>
    <p class="pequeno suave contas-conta-n">Conta ${n + 1}${sondagem ? '' : ` de ${rodada.ids.length}`}</p>`;
}

function htmlCorrecao(conta, r, acabou, sondagem) {
  const titulo = r.certa ? 'Correto!' : r.titulo || 'Ainda não';
  const corpo = r.certa ? `<p>${comFracoes(`${conta.texto} = ${conta.certa}`)}</p>${r.dica ? `<p class="pequeno">${comFracoes(r.dica)}</p>` : ''}`
    : `<p>A resposta é <b>${comFracoes(conta.certa)}</b>. Veja:</p>${htmlResolvida(conta)}`;
  return `<div class="pilha gaveta"><div class="feedback feedback--${r.certa ? 'acerto' : 'erro'}">
    <p class="feedback__titulo"><span class="feedback__selo" aria-hidden="true">${r.certa ? ICONES.certo : ICONES.errado}</span> <span class="feedback__texto">${esc(titulo)}</span></p>${corpo}</div>
    <button type="button" class="botao" id="proxima">${acabou ? (sondagem ? 'Ver o meu caminho' : 'Ver o resultado') : 'Próxima conta'}</button></div>`;
}

export async function render(container, params, ctx) {
  if (params[0] === 'fim') { await renderFim(container, ctx, (await obterContas()).rodada); return; }
  const rodada = await abrirRodada(), conta = contaDaVez(rodada), sondagem = rodada.tipo === 'sondagem';
  container.innerHTML = `<div class="pilha" id="t-fazer-contas">${htmlTopo(rodada)}
    <section class="card card--questao pilha" data-formato="numerica"><div class="conta-grande">${htmlConta(conta)}</div>${digitada(conta)}
      ${sondagem ? '<button type="button" class="botao botao--fantasma" id="pular">Pular</button>' : ''}</section>
    <div id="area-feedback" aria-live="polite"></div></div>`;
  if (![6, 7, 8].includes(conta.degrau)) container.querySelector('#dica-digitada').remove(); // vírgula e barra só nos decimais e nas frações
  const seguir = (r) => {
    if (!container.isConnected) return; // saiu da tela enquanto gravava: a conta já está guardada
    if (r.rodada.fim) enviarDepois(); // o professor vê o degrau; sem nuvem ligada, não faz nada
    if (!r.rodada.fim) { render(container, params, ctx).then(() => window.scrollTo(0, 0)); return; }
    ctx.navegar(sondagem ? 'contas' : 'fazer-contas/fim');
  };

  ligarQuestao(container, NUMERICA, async (bruto) => {
    const r = await responderConta(bruto);
    if (!r) { toast('Digite um número, por exemplo 3/4 ou 0,75.'); return false; }
    contarMissao({ tipo: 'conta' }).catch((e) => console.error(e)); // missão do dia: nunca atrapalha a conta
    if (!container.isConnected) return true;
    const { correcao } = r;
    tocarSe(null, correcao.certa ? 'acerto' : 'erro');
    marcarCorrecao(container, NUMERICA, bruto, correcao.certa);
    container.querySelector('#pular')?.remove();
    container.querySelector('.card--questao').classList.add('conta-corrigida', ...(!correcao.certa && conta.resolvida ? ['conta-em-pe-na-explicacao'] : [])); // o teclado sai e a explicação cabe na tela
    container.querySelector('.pontos')?.children[r.rodada.respostas.length - 1].setAttribute('class', correcao.certa ? 'certo' : 'errado');
    container.querySelector('#area-feedback').innerHTML = htmlCorrecao(conta, correcao, Boolean(r.rodada.fim), sondagem);
    const proxima = container.querySelector('#proxima');
    proxima.focus({ preventScroll: true });
    proxima.addEventListener('click', () => { proxima.disabled = true; seguir(r); });
    return true;
  }, () => tocarSe(null, 'toque'));
  const pular = container.querySelector('#pular');
  pular?.addEventListener('click', async () => { pular.disabled = true; container.querySelector('#conferir').disabled = true; seguir(await responderConta(null)); });
}
