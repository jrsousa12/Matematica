// Loja (V6.7; referência do professor: loja da Supercell): saldo de moedas, oferta do dia em destaque,
// itens de estudo (dica, proteção da sequência) e temas do céu. Moeda só se ganha estudando.
// Regras em js/motor/loja.js; gravação em js/db/loja-repo.js.

import { ITENS, AVATARES, totalDicas, podeComprar, precoHoje, ofertaDoDia, avatarTem, avatarAtual } from '../motor/loja.js';
import { nivelPorXp } from '../motor/gamification.js';
import { obterProgresso } from '../db/progress-repo.js';
import { lojaDoDia, comprarItem, usarTema, usarAvatar } from '../db/loja-repo.js';
import { hoje } from '../util/datas.js';
import { esc, toast, abrirModal, formatarNumero } from './comum.js';
import { ICONES } from './icones.js';
import { avatar } from './avatares.js';

function quanto(item, loja) {
  if (item.id === 'dica') return `Você tem ${totalDicas(loja)}`;
  if (item.id === 'protecao') return `Você tem ${loja.protecoes}`;
  return '';
}

function botaoItem(item, ctx) {
  const { loja, dia } = ctx;
  if (item.tipo === 'tema' && loja.temas.includes(item.id)) {
    return loja.tema === item.id ? '<span class="selo-loja">Em uso</span>'
      : `<button class="botao botao--secundario botao--compacto" data-usar="${item.id}">Usar</button>`;
  }
  const pode = podeComprar(item, ctx);
  const preco = precoHoje(item, dia);
  if (!pode.ok && pode.motivo.startsWith('Abre')) return `<span class="selo-loja selo-loja--fechado">${ICONES.cadeado} ${pode.motivo}</span>`;
  return `<button class="botao botao--secundario botao--compacto botao-preco" data-comprar="${item.id}" ${pode.ok ? '' : 'disabled'}
    aria-label="Comprar ${esc(item.nome)} por ${preco} moedas">${ICONES.moeda} ${preco}</button>
    ${pode.ok ? '' : `<span class="pequeno suave">${esc(pode.motivo)}</span>`}`;
}

function cartaoAvatar(a, ctx) {
  const tem = avatarTem(ctx.loja, a.id);
  const pode = podeComprar(a, ctx);
  let acao;
  if (tem) acao = avatarAtual(ctx.loja) === a.id ? '<span class="selo-loja">Em uso</span>'
    : `<button class="botao botao--secundario botao--compacto" data-avatar="${a.id}">Usar</button>`;
  else acao = `<button class="botao botao--secundario botao--compacto botao-preco" data-comprar="${a.id}" ${pode.ok ? '' : 'disabled'}
    aria-label="Comprar ${esc(a.nome)} por ${a.preco} moedas">${ICONES.moeda} ${a.preco}</button>`;
  return `<article class="card item-avatar" data-avatar-item="${a.id}">${avatar(a.id)}<strong>${esc(a.nome)}</strong>${acao}</article>`;
}

function cartaoItem(item, ctx, oferta = false) {
  const amostra = item.tipo === 'tema' ? `<span class="tema-amostra tema-amostra--${item.id}" aria-hidden="true"></span>`
    : `<span class="item-loja__icone" aria-hidden="true">${ICONES[item.icone] || ''}</span>`;
  return `<article class="card item-loja${oferta ? ' item-loja--oferta' : ''}" data-item="${item.id}">
    ${oferta ? '<span class="faixa-loja">Oferta do dia</span>' : ''}
    ${amostra}
    <div class="item-loja__corpo"><strong>${esc(item.nome)}</strong><span class="pequeno suave">${esc(item.descricao)}</span>
      ${quanto(item, ctx.loja) ? `<span class="pequeno">${quanto(item, ctx.loja)}</span>` : ''}</div>
    <div class="item-loja__acao">${botaoItem(item, ctx)}</div></article>`;
}

export async function render(container, params, ctxRota) {
  const [progresso, loja] = await Promise.all([obterProgresso(), lojaDoDia()]);
  const dia = hoje();
  const ctx = { moedas: progresso.moedas || 0, nivel: nivelPorXp(progresso.xp_total || 0), loja, dia };
  const oferta = ITENS.find((i) => i.id === ofertaDoDia(dia));
  const outros = ITENS.filter((i) => i !== oferta);
  container.innerHTML = `
    <div class="pilha loja">
      <div class="linha-titulo"><h1>Loja</h1>
        <span class="saldo-loja" aria-label="${ctx.moedas} moedas">${ICONES.moeda} ${formatarNumero(ctx.moedas)}</span></div>
      <p class="pequeno suave">Moeda só se ganha estudando: missões, acertos e simulados.</p>
      ${cartaoItem(oferta, ctx, true)}
      <h2 class="rotulo">Para estudar</h2>
      <div class="grade-loja">${outros.filter((i) => i.tipo === 'estoque').map((i) => cartaoItem(i, ctx)).join('')}</div>
      <h2 class="rotulo">Temas do céu</h2>
      <div class="grade-loja">${outros.filter((i) => i.tipo === 'tema').map((i) => cartaoItem(i, ctx)).join('')}
        ${loja.tema ? '<button class="botao botao--fantasma" data-usar="">Voltar ao céu de sempre</button>' : ''}</div>
      <h2 class="rotulo">Símbolos do perfil</h2>
      <div class="grade-avatares">${AVATARES.map((a) => cartaoAvatar(a, ctx)).join('')}</div>
    </div>`;

  const recarregar = () => render(container, params, ctxRota);
  container.querySelectorAll('[data-usar]').forEach((b) => b.addEventListener('click', async () => {
    await usarTema(b.dataset.usar || null);
    recarregar();
  }));
  container.querySelectorAll('[data-avatar]').forEach((b) => b.addEventListener('click', async () => {
    await usarAvatar(b.dataset.avatar);
    recarregar();
  }));
  container.querySelectorAll('[data-comprar]').forEach((b) => b.addEventListener('click', () => {
    const item = [...ITENS, ...AVATARES].find((i) => i.id === b.dataset.comprar);
    const { el, fechar } = abrirModal(`<h2>Comprar ${esc(item.nome)}?</h2>
      <p>Custa <strong>${precoHoje(item, dia)} moedas</strong>. Você fica com ${ctx.moedas - precoHoje(item, dia)}.</p>
      <button class="botao" data-sim>Comprar</button><button class="botao botao--fantasma" data-nao>Agora não</button>`);
    el.querySelector('[data-nao]').addEventListener('click', fechar);
    el.querySelector('[data-sim]').addEventListener('click', async (e) => {
      e.currentTarget.disabled = true; // dois toques rápidos não compram duas vezes
      try {
        await comprarItem(item);
        toast(item.tipo === 'tema' ? `${item.nome} no seu céu!` : item.tipo === 'avatar' ? `${item.nome} é o seu símbolo!` : `${item.nome} guardada.`);
      } catch (e) {
        toast(e.message || 'Não deu para comprar agora.');
      }
      fechar();
      recarregar();
    });
  }));
}
