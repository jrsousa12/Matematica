// Desenho de cada tipo de tela da lição (V6.5b): ideia, exemplo, atenção, guiado e fim (resumo da ficha).
// O conteúdo vem do autor (JSON versionado) e pode ter HTML simples (sup, sub, frac) e [[ ]] para destacar.

import { desenhar } from '../figuras/figuras.js';
import { destacar, ehResposta } from '../motor/licao.js';
import { corpoQuestao } from './questao-ui.js';
import { ICONES } from './icones.js';
import { esc } from './comum.js';
import { botaoOuvir } from './voz.js';
import { botaoPassos } from './passos.js';
import { botaoLeiaMais } from './leia-mais.js';

// Alto-falante (F2.1) no canto da tela: lê os trechos com [data-falar].
const ouvir = () => `<div class="ouvir-licao">${botaoOuvir('Ouvir esta tela')}</div>`;

function figura(f) {
  if (!f) return '';
  const r = desenhar(f);
  return r.svg ? `<figure class="figura figura--grande" role="img" aria-label="${esc(f.descricao || '')}">${r.svg}</figure>` : '';
}

const ideia = (t) => `<section class="card folha-licao tela-licao tela-licao--ideia">${ouvir()}
    <p class="licao-ideia" data-falar>${destacar(t.texto)}</p>${figura(t.figura)}</section>`;

const exemplo = (t) => `<section class="card folha-licao tela-licao tela-licao--exemplo">${ouvir()}
    <span class="rotulo">${esc(t.titulo || 'Exemplo')}</span>
    <p class="licao-enunciado" data-falar>${t.enunciado}</p>
    <ol class="passos" id="passos">${t.passos.map((p, i) => `<li data-falar style="--i:${i}" class="${ehResposta(p) ? 'passo-resposta' : ''}">${destacar(p)}</li>`).join('')}</ol>
    <button class="botao botao--fantasma botao--compacto" id="revelar">Mostrar todos os passos</button>
  </section>`;

const atencao = (t) => `<section class="card folha-licao tela-licao tela-licao--atencao">${ouvir()}
    <p class="atencao__titulo" data-falar><span aria-hidden="true">${ICONES.cuidado}</span> Cuidado com este erro</p>
    <div class="atencao__caixa atencao__caixa--erro"><span aria-hidden="true">${ICONES.errado}</span>
      <p data-falar><strong>O erro comum</strong><br>${destacar(t.erro)}</p></div>
    <div class="atencao__caixa atencao__caixa--certo"><span aria-hidden="true">${ICONES.certo}</span>
      <p data-falar><strong>O jeito certo</strong><br>${destacar(t.certo)}</p></div>
  </section>`;

const guiado = (t) => `<section class="card folha-licao pilha tela-licao tela-licao--guiado" data-formato="${t.questao.tipo}">
    <span class="rotulo">Agora é com você</span>
    <p class="pequeno suave">Tente resolver. Aqui você pode errar à vontade: não vale XP.</p>
    ${corpoQuestao(t.questao)}
    ${t.dica ? `<button class="botao botao--fantasma botao--compacto" id="ver-dica"><span aria-hidden="true">${ICONES.dica || ''}</span> Ver uma dica</button>
      <p class="dica-licao" id="dica" hidden>${t.dica}</p>` : ''}
    <div id="resposta-guiada" aria-live="polite"></div>
  </section>`;

function fim(licao) {
  const f = licao.ficha;
  const resumo = f?.topicos?.length ? `<ul class="resumo-licao">${f.topicos.map((x) => `<li data-falar>${destacar(x)}</li>`).join('')}</ul>
    ${f.cuidado ? `<p class="resumo-cuidado" data-falar><span aria-hidden="true">${ICONES.cuidado}</span> ${destacar(f.cuidado)}</p>` : ''}`
    : '<p class="suave">Você pode reler a ficha-resumo quando quiser.</p>';
  return `<section class="card folha-licao pilha-sm tela-licao tela-licao--fim">${f?.topicos?.length ? ouvir() : ''}
    <h2>${f?.topicos?.length ? 'Resumo' : 'Fim da lição'}</h2>
    ${resumo}
    ${botaoLeiaMais(licao)}
    <a class="botao botao--secundario" href="#/ficha/${esc(licao.habilidade)}">${f?.topicos?.length ? 'Ver a ficha completa' : 'Ver a ficha-resumo'}</a>
  </section>`;
}

export function htmlTela(t, licao) {
  if (t.tipo === 'ideia') return ideia(t);
  if (t.tipo === 'exemplo') return exemplo(t);
  if (t.tipo === 'atencao') return atencao(t);
  if (t.tipo === 'guiado') return guiado(t);
  return fim(licao);
}

// Correção do exercício guiado: gaveta com certo/errado, motivo do erro e explicação; sem XP.
export function htmlCorrecaoGuiada(q, r, certa) {
  const motivo = !r.correta && r.motivo ? `<p class="pequeno">${r.motivo}</p>` : '';
  return `<div class="gaveta"><div class="feedback ${r.correta ? 'feedback--acerto' : 'feedback--erro'}">
    <p class="feedback__titulo"><span class="feedback__selo" aria-hidden="true">${r.correta ? ICONES.certo : ICONES.errado}</span>
      <span class="feedback__texto">${r.correta ? 'Muito bem!' : `A resposta certa é ${certa}.`}</span></p>
    ${motivo}<p class="pequeno">${r.correta ? q.explicacao_acerto : q.explicacao_erro}</p>${botaoPassos(q)}</div></div>`;
}
