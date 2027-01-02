// Tela Códigos (área Aula): criar um código de simulado, desafio ou revisão e ver, na mesma lista, todos os já criados.
// Cada tipo tem o seu arquivo (codigos-*.js), com texto, htmlForm() e ligar(), que devolve listar() e as ações da lista.
import { db, lerConfig } from '../db/schema.js';
import { lerBase } from '../db/teacher-repo.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { lerRota } from '../util/rotas.js';
import { formatarDataHoraBr } from '../util/datas.js';
import { esc, pilula } from './comum.js';
import { htmlPartes, ligarPartes } from './partes.js';
import * as simulado from './codigos-simulado.js';
import * as desafio from './codigos-desafio.js';
import * as revisao from './codigos-revisao.js';

const TIPOS = { simulado, desafio, revisao };
const NOMES = { simulado: 'Simulado', desafio: 'Desafio', revisao: 'Revisão' };

// Os mais novos primeiro; os que vieram de outro computador não têm data e ficam no fim.
export const ordenarCodigos = (lista) => lista.sort((a, b) => String(b.criado_em ?? '').localeCompare(String(a.criado_em ?? '')));

const htmlItem = (r) => `<li class="codigo-feito" data-tipo="${r.id}"><span><strong>${esc(r.nome)}</strong>${r.conhecido === false ? ` ${pilula('não criado aqui', 'cinza')}` : ''}
  <small>${r.tipo}${r.criado_em ? ` · ${formatarDataHoraBr(r.criado_em)}` : ''} · ${esc(r.detalhe)}</small></span><code>${esc(r.codigo)}</code>
  <span class="barra-acao">${Object.entries(r.acoes).map(([acao, nome]) => `<button type="button" class="botao" data-acao="${acao}" data-codigo="${esc(r.codigo)}">${nome}</button>`).join('')}</span></li>`;

export async function renderizar(el) {
  const [conteudo, base, config] = await Promise.all([carregarConteudo(), lerBase(), lerConfig()]);
  const pedida = lerRota(location.hash).parte;
  const inicial = Object.hasOwn(TIPOS, pedida ?? '') ? pedida : 'simulado';
  el.innerHTML = `<h1 class="nao-imprimir">Códigos</h1>
    <section class="cartao nao-imprimir"><h2>Criar um código</h2>${htmlPartes('Tipo de código', NOMES, inicial)}
      ${Object.entries(TIPOS).map(([id, t]) => `<div data-corpo="${id}" ${id === inicial ? '' : 'hidden'}><p class="suave">${t.texto}</p>${t.htmlForm(conteudo)}</div>`).join('')}</section>
    <div id="saida"></div>
    <section class="cartao nao-imprimir"><h2>Códigos criados</h2><p class="suave">O aluno digita em Praticar, "Tenho um código".</p><div id="lista-codigos"></div></section>`;

  // Prova, projeção ou resultados: uma coisa por vez, entre o formulário e a lista.
  function mostrar(id, html, classe = '') {
    const area = Object.assign(document.createElement('section'), { id, className: `cartao ${classe}`, innerHTML: html });
    el.querySelector('#saida').replaceChildren(area);
    setTimeout(() => area.scrollIntoView({ block: 'start' }));
    return area;
  }
  let feitos = [];
  async function desenharLista() {
    const salvos = await db.simulados.toArray();
    feitos = ordenarCodigos(Object.entries(ligados).flatMap(([id, t]) => t.listar(salvos).map((r) => ({ ...r, id }))));
    el.querySelector('#lista-codigos').innerHTML = feitos.length ? `<ul class="codigos-feitos">${feitos.map(htmlItem).join('')}</ul>` : '<p class="suave">Nenhum código criado ainda.</p>';
  }
  const ctx = { conteudo, base, config, titulos: new Map(conteudo.habilidades.map((h) => [h.codigo, h.titulo])), mostrar, mudou: desenharLista };
  const ligados = Object.fromEntries(Object.entries(TIPOS).map(([id, t]) => [id, t.ligar(el, ctx)]));

  ligarPartes(el, (parte) => el.querySelectorAll('[data-corpo]').forEach((c) => { c.hidden = c.dataset.corpo !== parte; }), 'codigos');
  el.querySelector('#lista-codigos').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-acao]');
    if (!botao) return;
    const item = feitos.find((r) => r.codigo === botao.dataset.codigo);
    ligados[item.id][botao.dataset.acao](item);
  });
  await desenharLista();
}
