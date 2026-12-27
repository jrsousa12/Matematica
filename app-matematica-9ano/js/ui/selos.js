// Selos de conquista nas telas: desenho com o movimento de cada nível, coleção no Perfil (os que faltam em silhueta),
// selo grande ao tocar e "Novo selo" no Resultado. Desenhos em icons/selos/: um centro e uma moldura por área e nível (V2.4 do professor, materiais/pranchas-selos/).

import { resumoSelos, AREAS_SELOS, NIVEIS_SELOS } from '../motor/selos.js';
import { abrirModal, esc, plural } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';

const ARQUIVO = ['1-bronze', '2-prata', '3-ouro', '4-cristal', '5-lendario'];
const area = (id) => AREAS_SELOS.find((a) => a.id === id);
const perfeitas = (n) => plural(n, 'rodada perfeita', 'rodadas perfeitas');

// vivo = com o movimento do nível (só no selo grande; na coleção todos ficam parados). Bronze, Prata e Ouro nunca se movem.
export function desenhoSelo(idArea, nivel, { ganho = true, vivo = false } = {}) {
  const img = (nome) => `<img src="icons/selos/${nome}.svg" alt="" loading="lazy" decoding="async">`;
  const anima = vivo && ganho;
  const desenho = `${area(idArea).desenho}-${ARQUIVO[nivel - 1]}`;
  return `<span class="selo-area selo-area--${nivel}${ganho ? '' : ' selo-area--falta'}${anima ? ' selo-area--vivo' : ''}" data-area="${idArea}" aria-hidden="true">
    ${anima && nivel === 5 ? '<i class="selo-area__raios"></i>' : ''}${anima && nivel >= 4 ? '<i class="selo-area__aura"></i>' : ''}
    ${img(`centro-${desenho}`)}${img(`moldura-${desenho}`)}
    ${anima && nivel >= 4 ? `<i class="selo-area__luz"></i>${'<b></b>'.repeat(nivel === 5 ? 5 : 3)}` : ''}</span>`;
}

// O que falta para o próximo selo da área.
function textoProximo(a) {
  if (!a.proximo) return `${perfeitas(a.perfeitas)}. Todos os selos desta área são seus!`;
  return `${a.perfeitas} de ${a.proximo.meta} ${a.proximo.meta === 1 ? 'perfeita' : 'perfeitas'} para o selo ${a.proximo.nome}`;
}

function htmlArea(a) {
  const pct = a.proximo ? Math.round((a.perfeitas / a.proximo.meta) * 100) : 100;
  return `<section class="card pilha-sm" data-area-selo="${a.id}">
    <h3>${esc(a.nome)}</h3>
    <p class="pequeno suave">${a.ganhos} de ${a.niveis.length} selos</p>
    <div class="barra-progresso" aria-hidden="true"><span style="width:${pct}%"></span></div>
    <p class="pequeno">${textoProximo(a)}</p>
    <div class="selos-grade">${a.niveis.map((n) => `<button type="button" class="selo-botao clicavel" data-selo="${a.id}-${n.nivel}">
      ${desenhoSelo(a.id, n.nivel, { ganho: n.ganho })}<strong>${n.nome}</strong>
      <span class="suave">${n.ganho ? 'Ganho' : `${n.meta} ${n.meta === 1 ? 'perfeita' : 'perfeitas'}`}</span></button>`).join('')}</div>
  </section>`;
}

// Seção do Perfil, logo antes das Conquistas. Fechada até o aluno abrir (são 25 desenhos).
export function htmlSelos(dados) {
  const r = resumoSelos(dados);
  return `<details class="pilha-sm grade-2__inteiro secao-aberta" id="sec-selos">
    <summary><h2>Selos (${r.ganhos} de ${r.total})</h2></summary>
    <p class="pequeno">Acerte tudo numa missão, num treino relâmpago ou num simulado: é uma rodada perfeita. Ela conta para as áreas que mais apareceram na rodada.</p>
    <div class="selos-areas">${r.areas.map(htmlArea).join('')}</div>
  </details>`;
}

function abrirSelo(a, n) {
  const { el, fechar } = abrirModal(`<div class="pilha-sm centro selo-aberto">
    ${desenhoSelo(a.id, n.nivel, { ganho: n.ganho, vivo: true })}
    <h2>${n.nome} em ${esc(a.nome)}</h2>
    <p>${n.ganho ? `${perfeitas(n.meta)}${n.data ? `. Ganho em ${formatarDiaBr(n.data)}` : ''}.`
    : `Você tem ${perfeitas(a.perfeitas)}. ${n.faltam === 1 ? 'Falta' : 'Faltam'} ${n.faltam} para este selo.`}</p>
    <button type="button" class="botao botao--fantasma botao--compacto" data-f>Fechar</button></div>`);
  el.querySelector('[data-f]').onclick = fechar;
}

export function ligarSelos(container, dados) {
  const { areas } = resumoSelos(dados);
  container.querySelectorAll('[data-selo]').forEach((b) => b.addEventListener('click', () => {
    const [id, nivel] = b.dataset.selo.split('-');
    const a = areas.find((x) => x.id === id);
    abrirSelo(a, a.niveis[nivel - 1]);
  }));
}

// Resultado: um cartão por selo ganho nesta rodada.
export function blocoSelosNovos(r) {
  return (r.selos || []).map(({ area: id, nivel }) => {
    const n = NIVEIS_SELOS[nivel - 1];
    const prox = NIVEIS_SELOS[nivel];
    return `<section class="card card--destaque centro pilha-sm recompensa selo-novo" data-som="nivel" data-festa>
      ${desenhoSelo(id, nivel, { vivo: true })}
      <h2>Novo selo: ${n.nome} em ${esc(area(id).nome)}</h2>
      <p class="pequeno">${perfeitas(n.meta)}. ${prox ? `Faltam ${prox.meta - n.meta} para o selo ${prox.nome}.` : 'É o maior selo desta área!'}</p></section>`;
  }).join('');
}
