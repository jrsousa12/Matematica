// "Minha coleção" (organização das telas, aprovada em 02/01/2027): figurinhas, cartas, troféus, selos, conquistas e
// acessórios num lugar só. Álbum e Cartas têm tela própria; as outras abrem aqui: #/colecao/trofeus, selos, conquistas, acessorios.
import { resumoPerfil } from '../motor/resumos.js';
import { formatarDiaBr } from '../util/datas.js';
import { dadosDaColecao, arte, barra } from './colecao-peca.js';
import { cartaoPerto, htmlConquistas, ligarConquistas } from './conquistas.js';
import { htmlSelos, ligarSelos } from './selos.js';
import { htmlAcessorios, ligarAcessorios } from './perfil-acessorios.js';
import { htmlPar } from './perfil-par.js';
import { htmlTrofeu } from './chefao-svg.js';
import { abrirTrofeu } from './trofeu-tela.js';
import { esc } from './comum.js';

const htmlTrofeus = (trofeus) => `<section class="pilha-sm" id="sec-trofeus">
  <h2>Troféus dos bimestres (${trofeus.filter((t) => t.conquistado).length} de ${trofeus.length})</h2>
  <div class="trofeus-grade">${trofeus.map((t) => `
    <button type="button" class="trofeu-card ${t.conquistado ? 'trofeu-card--ganho' : 'trofeu-card--falta'}" data-bimestre="${t.bimestre}">
      <div class="trofeu-card__vitrine">${htmlTrofeu(t.bimestre, t.conquistado)}</div>
      <span class="trofeu-card__etiqueta">${t.sub}</span>
      <strong>${esc(t.nome)}</strong>
      <small>${t.conquistado ? `Ganho em ${formatarDiaBr(t.data)}` : 'Vença o chefão'}</small>
      <span class="ver" aria-hidden="true">Ver</span>
    </button>`).join('')}</div>
</section>`;

// Cada parte: [título da tela, HTML, o que ligar depois].
const PARTES = {
  trofeus: ['Troféus', async ({ r }) => htmlTrofeus(r.trofeus) + (await htmlPar()).concluidos,
    (c, { r }) => c.querySelectorAll('.trofeu-card').forEach((b, i) => b.addEventListener('click', () => abrirTrofeu(r.trofeus[i])))],
  selos: ['Selos', ({ r }) => htmlSelos(r.selos), (c, { r }) => ligarSelos(c, r.selos)],
  conquistas: ['Conquistas', ({ r, contagens }) => htmlConquistas(r.badges, contagens), (c, { r, contagens }) => ligarConquistas(c, r.badges, contagens)],
  acessorios: ['Acessórios', ({ ganhos }) => htmlAcessorios(ganhos), (c, { ganhos }) => ligarAcessorios(c, ganhos)]
};

const peca = (p, desenho) => `<a class="card colecao-peca" href="#/${p.rota}" data-colecao="${p.id}">${arte(desenho)}
  <span class="bloco-aba__titulo">${p.nome}</span><span class="pequeno suave">${p.tem} de ${p.total}</span>${barra(p.percentual)}</a>`;

export async function render(container, params = []) {
  const dados = await dadosDaColecao(await resumoPerfil());
  const parte = Object.hasOwn(PARTES, params[0] ?? '') ? PARTES[params[0]] : null;
  if (parte) {
    const [titulo, html, ligar] = parte;
    container.innerHTML = `<div class="pilha"><h1 class="sr">${titulo}</h1>${await html(dados)}</div>`;
    if (container.isConnected) document.getElementById('titulo-pagina').textContent = titulo;
    ligar(container, dados);
    return;
  }
  container.innerHTML = `<div class="pilha" id="t-colecao"><h1 class="sr">Minha coleção</h1>
    ${cartaoPerto(dados.conquistas.perto)}
    <div class="colecao-grade">${dados.resumo.pecas.map((p) => peca(p, dados.artes[p.id])).join('')}</div></div>`;
}
