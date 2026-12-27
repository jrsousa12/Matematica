// Laboratório "Quem é este?" (F9.10, L5): um pedaço ampliado de gráfico; o aluno diz qual é e afasta para conferir.
// Figuras, dicas e frases em motor/lab-quem-e.js.

import * as M from '../../motor/lab-quem-e.js';
import { htmlEscolha, ligarEscolha, marcarEscolha } from './pecas.js';
import { plano } from './plano.js';

export { DESAFIOS } from '../../motor/lab-quem-e.js';
export const INICIO = 'Que gráfico é este? Escolha e depois afaste para conferir.';
export const estadoInicial = () => ({ p: { figura: 0, zoom: 0, resposta: '' }, desafio: null });
export const comecar = (estado, i) => { estado.desafio = M.DESAFIOS[i]; estado.p = { ...estado.p, resposta: '' }; };

function svgRecorte(figura, zoom) {
  const longe = M.JANELAS[zoom] >= 5; // de longe o quadro volta para o meio e ganha os eixos
  const q = plano(longe ? [0, 0] : figura.centro, M.JANELAS[zoom]);
  return `<rect x="8" y="8" width="304" height="304" fill="var(--cor-superficie)"/>${q.malha(longe)}${q.curva((x) => M.valor(figura, x))}
    <rect x="8" y="8" width="304" height="304" rx="4" fill="none" stroke="var(--cor-texto)" stroke-width="3"/>`;
}

export function montar(palco, extras, { estado, explorar, mexeu }) {
  const opcoes = explorar ? M.TIPOS : estado.desafio.opcoes;
  palco.innerHTML = `<svg class="lab-desenho lab-desenho--quadrado" viewBox="0 0 320 320" role="img" aria-label="Pedaço ampliado de um gráfico"></svg>
    ${explorar ? '<div class="lab-ops lab-ops--duas"><button type="button" class="lab-tecla" data-zoom="-1">Aproximar</button><button type="button" class="lab-tecla" data-zoom="1">Afastar</button></div>' : ''}
    <div class="lab-duplas">${htmlEscolha('resposta', 'Qual é o gráfico', opcoes)}</div>`;
  extras.innerHTML = explorar ? '<button type="button" class="botao botao--secundario" id="lab-outra">Outro pedaço</button>' : '';

  const pintar = () => {
    const { p } = estado;
    palco.querySelector('svg').innerHTML = explorar ? svgRecorte(M.FIGURAS[p.figura], p.zoom) : svgRecorte(estado.desafio.figura, estado.desafio.zoom);
    marcarEscolha(palco, 'resposta', p.resposta);
    if (!explorar) return;
    palco.querySelector('[data-zoom="-1"]').disabled = p.zoom === 0;
    palco.querySelector('[data-zoom="1"]').disabled = p.zoom === M.JANELAS.length - 1;
  };
  const por = (mudanca, frase) => { estado.p = { ...estado.p, ...mudanca }; pintar(); mexeu(frase()); };
  ligarEscolha(palco, 'resposta', (resposta) => por({ resposta }, () => (explorar ? M.fraseResposta(estado.p) : '')));
  palco.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => por({ zoom: estado.p.zoom + Number(b.dataset.zoom) }, () => M.fraseZoom(estado.p.zoom))));
  extras.querySelector('#lab-outra')?.addEventListener('click', () => por({ figura: (estado.p.figura + 1) % M.FIGURAS.length, zoom: 0, resposta: '' }, () => INICIO));
  pintar();
}
