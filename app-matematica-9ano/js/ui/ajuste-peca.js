// Peças da tela Configurações (U5 da beleza uniforme): grupo com desenho, linha de ajuste, barra de escolha e chave liga e desliga.
import { forma, sombra, risco, brilho, bola, caixa, estrela, quadro } from './icones-ilustrados.js';
import { azulejo } from './desenhos-estudo.js';

const DESENHOS = {
  tela: forma('M24 4C12 4 4 12 4 23s8 20 18 20c4 0 4-3 3-5-1-3 1-5 4-5h7c5 0 8-4 8-10C44 12 35 4 24 4z', 'br') + sombra('M44 23c0 6-3 10-8 10h-7c-3 0-5 2-4 5 1 2 1 5-3 5-3 0-5-.5-8-2 9 0 7-12 15-13 7-1 11-4 10-14 3 3 5 6 5 9z', 0.16) + bola(14, 19, 3.6, 'co', 2) + bola(23, 12.500, 3.6, 'am', 2) + bola(33, 16, 3.6, 've', 2) + bola(13.500, 29, 3.6, 'ci', 2) + brilho('M9 14a16 16 0 0 1 7-6'),
  som: risco('M33 17a10 10 0 0 1 0 14M38 11a19 19 0 0 1 0 26', '', 6) + risco('M33 17a10 10 0 0 1 0 14M38 11a19 19 0 0 1 0 26', 'am', 2.8) + forma('M4 17h9L26 6v36L13 31H4z', 'ci') + sombra('M26 18v24L13 31H7c10-1 17-5 19-13z') + brilho('M8 21h7l6-5'),
  ler: bola(24, 24, 20, 've') + sombra('M44 24a20 20 0 0 1-35 13C27 40 38 28 37 9a20 20 0 0 1 7 15z', 0.18) + bola(24, 13.500, 3.6, 'br', 2) + risco('M12.500 20.500c8 2 15 2 23 0M24 22v8M24 29l-5.500 9M24 29l5.500 9', '', 6.6) + risco('M12.500 20.500c8 2 15 2 23 0M24 22v8M24 29l-5.500 9M24 29l5.500 9', 'br', 3.6),
  celular: caixa(12, 3, 24, 42, 'ro', 6) + caixa(15.500, 9, 17, 27, 'ci', 2) + sombra('M31 4c3 0 5 2 5 5v30c0 4-3 6-6 6h-5c6-10 7-28 6-41z') + estrela(24, 22, 7, 'am') + risco('M22 40.500h4', 'br', 2.4) + brilho('M15 8c0-1 1-2 2-2', 1.6),
  codigo: forma('M5 12h38v7a5 5 0 0 0 0 10v7H5v-7a5 5 0 0 0 0-10z', 'am') + sombra('M35 13h8v6a5 5 0 0 0 0 10v6H26c8-5 11-13 9-22z') + risco('M12 20h15M12 27h9', '', 2.8) + estrela(33, 24, 6, 'br') + brilho('M9 16h10'),
  apagar: caixa(10, 14, 28, 30, 'co', 4) + sombra('M31 15h4a3 3 0 0 1 3 3v22a4 4 0 0 1-4 4H22c8-6 11-17 9-29z') + caixa(6, 8, 36, 8, 'br', 3) + caixa(18, 3, 12, 5, 'cz', 2) + risco('M18 22v15M24 22v15M30 22v15', '', 2.6) + brilho('M10 11.500h10', 1.8, 0.9)
};
export const NOMES_GRUPOS = Object.keys(DESENHOS);

export const grupo = (desenho, titulo, corpo) => (corpo ? `<section class="card pilha-sm grupo-ajustes">
  <div class="cartao-topo">${azulejo(quadro(DESENHOS[desenho]))}<h2>${titulo}</h2></div>${corpo}</section>` : '');

// atributos: o que o código usa para achar a linha (id, data-instalar).
export const linha = ({ titulo, texto = '', corpo = '', atributos = '', idTitulo = '' }) => `<div class="ajuste" ${atributos}>
  <h3${idTitulo ? ` id="${idTitulo}"` : ''}>${titulo}</h3>${texto ? `<p class="pequeno suave">${texto}</p>` : ''}${corpo}</div>`;

// opcoes: [valor, nome]; atributo: data-... que guarda o valor.
export const barra = (atributo, rotulo, opcoes, atual) => `<div class="meta-barra" role="group" aria-label="${rotulo}">
  ${opcoes.map(([v, nome]) => `<button type="button" ${atributo}="${v}" aria-pressed="${v === atual}">${nome}</button>`).join('')}</div>`;

export const chaveLiga = (pref, titulo, texto, ligado) => `<div class="ajuste ajuste--chave">
  <div><h3 id="pref-${pref}">${titulo}</h3><p class="pequeno suave">${texto}</p></div>
  <button type="button" class="chave" role="switch" data-pref="${pref}" aria-checked="${ligado}" aria-labelledby="pref-${pref}"><i></i></button>
  ${pref === 'notificacao' ? '<p class="pequeno suave" id="aviso-notificacao" role="status"></p>' : ''}</div>`;
