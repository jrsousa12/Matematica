// Contas do dia (A3, prévia aprovada em materiais/pranchas-contas/): primeira vez (ponto de partida) e o caminho dos
// 10 degraus em estrelas. As contas ficam em contas-fazer.js; o fim do dia, em contas-fim.js.
import { DEGRAUS } from '../motor/contas.js';
import { CONTAS_POR_DIA, MAXIMO_SONDAGEM, DIAS_BONS, MINIMO_BOM } from '../motor/contas-treino.js';
import { obterContas, irParaDegrau } from '../db/contas-repo.js';
import { TUDO_LIBERADO } from '../util/ambiente.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { esc } from './comum.js';
import { semQuebra } from './contas-desenho.js';
import { mostrarBausPendentes } from './bau.js';

export const astronauta = async (pose, classe) => htmlMascote(await carregarPose(pose), `mascote--respira ${classe}`);

async function htmlComeco(rodada) {
  return `<div class="pilha" id="t-contas-comeco">${await astronauta('acenando', 'contas-heroi')}
    <section class="card pilha"><h2 class="centro">Vamos achar o seu ponto de partida</h2>
    <ol class="contas-regras"><li>Você faz até ${MAXIMO_SONDAGEM} contas, da mais simples à mais difícil.</li>
      <li>Não sabe uma? Toque em “Pular”. Não vale nota.</li><li>O app começa o seu treino no lugar certo.</li></ol>
    <a class="botao" href="#/fazer-contas">${rodada ? 'Continuar' : 'Começar'}</a></section></div>`;
}

const ALTURA = 92, TOPO = 62; // distância entre as estrelas e folga em cima, em px

function htmlCaminho(treino) {
  const total = DEGRAUS.length, y = (i) => TOPO + (total - 1 - i) * ALTURA, direita = (i) => i % 2 === 1, x = (i) => (direita(i) ? 60 : 40);
  const situacao = (i) => (treino.completo || i + 1 < treino.degrau ? 'ok' : i + 1 === treino.degrau ? 'agora' : 'falta');
  const LEGENDA = { ok: 'Feito', agora: 'Você está aqui', falta: '' };
  const fios = DEGRAUS.slice(1).map((_, i) => `<line class="degrau-fio--${situacao(i) === 'ok' ? 'ok' : 'falta'}" x1="${x(i)}%" y1="${y(i)}" x2="${x(i + 1)}%" y2="${y(i + 1)}"/>`).join('');
  // Na lista a ordem é do 1 ao 10 (leitor de tela); na tela o 10 fica no alto
  const nos = DEGRAUS.map((d, i) => {
    const s = situacao(i), miolo = `<i>${i + 1}</i><span><b>${semQuebra(d.nome)}</b><small>${LEGENDA[s]}</small></span>`;
    return `<li class="degrau degrau--${s}${direita(i) ? '' : ' degrau--esq'}" style="top:${y(i)}px"${s === 'agora' ? ' aria-current="step"' : ''}>${
      TUDO_LIBERADO ? `<button type="button" data-degrau="${i + 1}">${miolo}</button>` : miolo}</li>`;
  }).join('');
  return `<div class="contas-ceu" style="height:${TOPO + (total - 1) * ALTURA + 50}px"><svg aria-hidden="true">${fios}</svg><ol>${nos}</ol></div>`;
}

function textoDeHoje(treino, feitas) {
  if (feitas) return ['Contas de hoje: feitas', 'Amanhã tem mais 10. Quer treinar agora? Estas não valem moedas nem dia.'];
  if (treino.completo) return ['Caminho completo!', 'As contas de hoje misturam os 10 degraus, para você não esquecer.'];
  const faltam = DIAS_BONS - treino.bons.length;
  return [`Hoje: ${DEGRAUS[treino.degrau - 1].nome.toLowerCase()}`, `Acerte ${MINIMO_BOM} de ${CONTAS_POR_DIA} em ${faltam === 1 ? 'mais 1 dia' : `${faltam} dias`} e ${treino.degrau === DEGRAUS.length ? 'complete o caminho' : 'suba para o próximo'}.`];
}

export async function render(container, params, { navegar, voltando }) {
  const { treino, rodada } = await obterContas();
  if (!treino.comecou) { container.innerHTML = await htmlComeco(rodada); return; }
  const feitas = rodada?.tipo === 'dia' && Boolean(rodada.fim), noMeio = rodada && !rodada.fim && rodada.respostas.length;
  const [titulo, texto] = textoDeHoje(treino, feitas);
  container.innerHTML = `<div class="pilha" id="t-contas">
    <section class="card contas-fala">${await astronauta('apontando', '')}<p><b>${esc(titulo)}</b><br>${esc(texto)}</p></section>
    ${TUDO_LIBERADO ? '<p class="pequeno">App de teste: toque num degrau para treinar nele.</p>' : ''}
    ${htmlCaminho(treino)}
    <div class="contas-fixo"><a class="botao" id="fazer-contas" href="#/fazer-contas">${noMeio ? `Continuar (${rodada.respostas.length} de ${CONTAS_POR_DIA})` : feitas ? 'Treinar mais 10' : `Fazer as ${CONTAS_POR_DIA} contas`}</a></div></div>`;
  container.querySelectorAll('[data-degrau]').forEach((b) => b.addEventListener('click', async () => {
    await irParaDegrau(Number(b.dataset.degrau));
    navegar('fazer-contas');
  }));
  if (!voltando) requestAnimationFrame(() => container.querySelector('.degrau--agora')?.scrollIntoView({ block: 'center' }));
  mostrarBausPendentes(); // o ponto de partida também conta para a missão do dia
}
