// Moldura dos laboratórios reformados (L1): abas Explorar e Desafios, "O que mudou?", correção, moedas e caminho da lição.
// Cada laboratório exporta: DESAFIOS (texto, comeco, ok, certo, errado), INICIO (frase; ou inicio(estado), se depende dele), estadoInicial() e
// montar(palco, extras, { estado, explorar, mexeu }), que desenha as peças e chama mexeu(frase) quando o aluno mexe.
// A moldura nunca redesenha o palco durante o toque: quem arrasta não perde a peça.

import { DESAFIOS_POR_LAB, proximoDesafio, situacaoDesafios } from '../../motor/lab-desafios.js';
import { concluirDesafio } from '../../db/labs-repo.js';
import { obterFeitos } from '../../db/conquistas-repo.js';
import { obterProgresso } from '../../db/progress-repo.js';
import { liberadasHoje, listarHabilidades, listarLicoesHab } from '../../db/hab-repo.js';
import { avisarConquistas } from '../conquista-aviso.js';
import { esc, formatarNumero } from '../comum.js';
import { ICONES } from '../icones.js';
import { tocarSe } from '../som.js';
import { htmlBarras } from './cartao.js';

const ultimaAba = {}; // quem foi à lição e voltou reencontra a aba

// Só mostra a lição se a habilidade dela já abriu para o aluno
async function licaoDoLab({ habilidade, idLicao }) {
  const [{ liberadas }, licoes] = await Promise.all([listarHabilidades().then(liberadasHoje), listarLicoesHab()]);
  return liberadas.some((h) => (h.codigo ?? h) === habilidade) ? licoes.find((l) => (idLicao ? l.id === idLicao : l.habilidade === habilidade)) : null;
}

async function atualizarMoedas() {
  const el = document.querySelector('#topo-moedas span');
  if (el) el.textContent = formatarNumero((await obterProgresso()).moedas);
}

export async function abrirLab(container, lab, proximo, { voltando = false } = {}) {
  const modulo = await lab.carregar();
  const [feitos, licao] = await Promise.all([obterFeitos(), licaoDoLab(lab)]);
  const situacao = situacaoDesafios(feitos, lab.id);
  let aba = voltando && ultimaAba[lab.id] || 'explorar';
  let indice = proximoDesafio(situacao);
  let resultado = null;
  let frase = modulo.INICIO;
  const estado = modulo.estadoInicial();

  container.innerHTML = `<div class="pilha lab-novo" id="t-lab">
    <h1 class="sr">${esc(lab.titulo)}</h1>
    <div class="jogos-abas" role="tablist"><button type="button" role="tab" data-aba="explorar" aria-controls="lab-folha">Explorar</button>
      <button type="button" role="tab" data-aba="desafios" aria-controls="lab-folha">Desafios <span id="lab-conta"></span></button></div>
    <section class="card pilha-sm" id="lab-folha" role="tabpanel">
      <div id="lab-pedido"></div><div id="lab-palco" data-lab-id="${esc(lab.id)}"></div><div id="lab-rodape" class="pilha-sm"></div><div id="lab-extras" class="pilha-sm"></div>
    </section>
    ${licao ? `<a class="botao botao--secundario" id="lab-licao" href="#/licao/${esc(licao.id)}">Ler a lição: ${esc(lab.licao)}</a>` : ''}
  </div>`;
  if (container.isConnected) document.getElementById('titulo-pagina').textContent = lab.titulo;
  const $ = (id) => container.querySelector(`#lab-${id}`);
  const fim = () => indice >= DESAFIOS_POR_LAB;

  const htmlPedido = () => {
    if (aba === 'explorar') return '';
    const barras = htmlBarras(situacao.map((f, i) => (f ? 'feito' : i === indice ? 'agora' : '')), `${situacao.filter(Boolean).length} de ${DESAFIOS_POR_LAB} desafios feitos`);
    return barras + (fim() ? `<div class="lab-res lab-res--certo"><strong>${ICONES.certo}Laboratório completo!</strong>Você fez os ${DESAFIOS_POR_LAB} desafios.</div>`
      : `<p class="lab-pedido"><span class="rotulo">Desafio ${indice + 1} de ${DESAFIOS_POR_LAB}</span><strong>${esc(modulo.DESAFIOS[indice].texto)}</strong></p>`);
  };
  const htmlRodape = () => {
    if (aba === 'explorar') return `<div class="lab-mudou" aria-live="polite"><strong>O que mudou?</strong><span id="lab-frase">${esc(frase)}</span></div>`;
    if (fim()) return `<a class="botao" id="lab-proximo" href="#/labs/${proximo.id}">Próximo laboratório</a>
      <button type="button" class="botao botao--fantasma" data-faz="refazer">Fazer os desafios de novo</button>`;
    const res = resultado ? `<div class="lab-res lab-res--${resultado.certo ? 'certo' : 'errado'}" role="status"><strong>${resultado.certo ? ICONES.certo : ICONES.errado}${resultado.titulo}</strong>${esc(resultado.texto)}</div>` : '';
    return res + (resultado?.certo ? `<button type="button" class="botao" data-faz="avancar">${indice === DESAFIOS_POR_LAB - 1 ? 'Terminar' : 'Próximo desafio'}</button>`
      : '<button type="button" class="botao" data-faz="conferir">Conferir</button>');
  };
  const rodape = () => { $('rodape').innerHTML = htmlRodape(); };
  const mexeu = (texto) => {
    frase = texto;
    if (aba === 'explorar') $('frase').textContent = texto;
    else if (resultado && !resultado.certo) {
      // O aviso sai mas o lugar dele fica: se a página encolhesse agora, o desenho fugiria do dedo que está arrastando
      $('rodape').style.minHeight = `${$('rodape').offsetHeight}px`;
      resultado = null; rodape();
    }
  };
  const desenhar = () => {
    ultimaAba[lab.id] = aba;
    container.querySelectorAll('[data-aba]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.aba === aba)));
    $('conta').textContent = `${situacao.filter(Boolean).length}/${DESAFIOS_POR_LAB}`;
    $('pedido').innerHTML = htmlPedido();
    $('extras').innerHTML = '';
    $('rodape').style.minHeight = '';
    rodape();
    modulo.montar($('palco'), $('extras'), { estado, explorar: aba === 'explorar', mexeu });
  };
  const comecar = (i) => { indice = i; resultado = null; frase = modulo.INICIO; if (!fim()) modulo.comecar(estado, i); desenhar(); };

  const acoes = {
    async conferir() {
      const d = modulo.DESAFIOS[indice];
      const certo = d.ok(estado.p);
      const moedas = certo ? await concluirDesafio(lab.id, indice) : 0;
      situacao[indice] ||= certo;
      resultado = { certo, texto: certo ? d.certo(estado.p) : d.errado(estado.p), titulo: !certo ? 'Ainda não' : moedas ? `Certo! +${moedas} moedas` : 'Certo!' };
      tocarSe(null, certo ? 'acerto' : 'erro');
      $('pedido').innerHTML = htmlPedido();
      $('conta').textContent = `${situacao.filter(Boolean).length}/${DESAFIOS_POR_LAB}`;
      rodape();
      $('rodape').scrollIntoView({ block: 'center' }); // no celular a correção nasceria atrás da barra de baixo
      if (moedas) await atualizarMoedas();
    },
    avancar() { comecar(indice + 1); window.scrollTo(0, 0); },
    refazer() { comecar(0); window.scrollTo(0, 0); }
  };
  container.addEventListener('click', (e) => {
    const b = e.target.closest('[data-faz], [data-aba]');
    if (!b) return;
    if (b.dataset.faz) { acoes[b.dataset.faz](); return; }
    if (b.dataset.aba === aba) return;
    aba = b.dataset.aba;
    if (aba === 'desafios') { comecar(indice); return; }
    frase = modulo.inicio?.(estado) ?? modulo.INICIO; // a frase dos desafios não serve aqui
    desenhar();
  });
  const usar = () => avisarConquistas('usados', `lab-${lab.id}`); // só abrir não conta: precisa mexer
  $('palco').addEventListener('click', usar, { once: true });
  if (aba === 'desafios') comecar(indice); else desenhar();
}
