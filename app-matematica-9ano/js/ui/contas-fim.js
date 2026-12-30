// Contas do dia (A3): fim da rodada (acertos, dias que contaram, moedas e as que voltam) e a subida de degrau.
import { DEGRAUS, contaDe } from '../motor/contas.js';
import { MINIMO_BOM, voltamAmanha } from '../motor/contas-treino.js';
import { obterContas } from '../db/contas-repo.js';
import { hoje, somarDias } from '../util/datas.js';
import { astronauta } from './contas.js';
import { comFracoes, semQuebra } from './contas-desenho.js';
import { mostrarBausPendentes } from './bau.js';
import { tocarSe } from './som.js';
import { plural } from './comum.js';

const nomeDoDia = (dia) => (dia === hoje() ? 'Hoje' : dia === somarDias(hoje(), -1) ? 'Ontem' : dia.split('-').slice(1).reverse().join('/'));
const nome = (degrau) => `<b>${semQuebra(DEGRAUS[degrau - 1].nome)}</b>`;

function htmlDias(fim) {
  if (!fim.dias.length) return '';
  const feitos = fim.dias.map((d) => `<span class="ok"><b>${d.acertos}</b>${nomeDoDia(d.dia)}</span>`).join('');
  return `<div class="contas-dias">${feitos}${fim.subiu ? '' : '<span><b aria-hidden="true">?</b>Próximo dia</span>'}</div>`;
}

function tituloDoDia(fim, completo) {
  if (!fim.valeu) return 'Treino a mais feito';
  if (completo) return 'Contas de hoje feitas';
  return fim.bom ? `Falta ${plural(fim.faltamDias, 'dia', 'dias')} para subir` : `Com ${MINIMO_BOM} de ${fim.total}, o dia conta para subir`;
}

function htmlSubiu(fim, completo) {
  const antes = `<p class="suave">Algumas contas dos degraus de antes ainda aparecem, para você não esquecer.</p>`;
  return `<section class="card pilha centro"><h2>${completo ? 'Você completou o caminho!' : `Você subiu para o degrau ${fim.degrau + 1}`}</h2>${htmlDias(fim)}
    <p>${completo ? `${nome(fim.degrau)} está feito, e os 10 degraus também. Agora as contas vêm misturadas.` : `${nome(fim.degrau)} está feito. Agora vem ${nome(fim.degrau + 1)}.`}</p>${completo ? '' : antes}
    ${fim.moedas ? `<p class="suave">+${fim.moedas} moedas. As contas mudam todo dia.</p>` : ''}</section>`;
}

export async function renderFim(container, { navegar }, rodada) {
  if (rodada?.tipo !== 'dia' || !rodada.fim) { navegar('contas'); return; } // endereço antigo ou de outro dia
  const { treino } = await obterContas(), { fim } = rodada, voltam = voltamAmanha(treino).map(contaDe);
  container.innerHTML = `<div class="pilha tela-ceu" id="t-contas-fim">${await astronauta(fim.subiu ? 'pulando' : 'feliz', 'contas-heroi')}
    ${fim.subiu ? htmlSubiu(fim, treino.completo) : `<section class="card pilha centro"><p class="contas-placar">${fim.acertos} de ${fim.total}</p><h2>${tituloDoDia(fim, treino.completo)}</h2>${htmlDias(fim)}
      <p class="suave">${fim.moedas ? `+${fim.moedas} moedas. As contas mudam todo dia.` : 'Estas não valem moedas. Amanhã tem mais 10.'}</p></section>`}
    ${voltam.length ? `<section class="card pilha-sm"><h3>${voltam.length === 1 ? 'Esta volta' : 'Estas voltam'} na próxima vez</h3><ul class="contas-voltam">${voltam.map((c) => `<li>${comFracoes(c.texto)}</li>`).join('')}</ul></section>` : ''}
    <a class="botao" href="#/${fim.subiu ? 'contas' : 'home'}">${fim.subiu ? 'Ver o caminho' : 'Continuar'}</a></div>`;
  tocarSe(null, fim.subiu ? 'nivel' : fim.moedas ? 'moedas' : 'parte');
  mostrarBausPendentes();
}
