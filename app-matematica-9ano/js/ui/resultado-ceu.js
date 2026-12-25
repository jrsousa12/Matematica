// Resultado na Constelação (V6.3b): blocos "O que você treinou hoje" e "Para revisar" e as partes que chegam
// uma por vez, com a tela rolando e o celular vibrando; um toque pula. Só monta HTML e revela; as contas vêm de motor/treinou.js.

import { treinouHoje, paraRevisar } from '../motor/treinou.js';
import { hoje, parseDia } from '../util/datas.js';
import { esc, plural } from './comum.js';
import { tocarSe, vibracaoPermitida, vibrar } from './som.js';
import { confete, festaParada } from './festa.js';
import { ICONES } from './icones.js';

// Números que sobem contando (P7b-3): vão de 0 a N em ~0,8 s, mantendo o "+" de quem tem.
function contar(el) {
  const alvo = Number(/\d+/.exec(el.textContent)?.[0]);
  if (!alvo) return;
  const sinal = el.textContent.startsWith('+') ? '+' : '';
  const t0 = performance.now();
  const passo = (t) => {
    if (!el.isConnected) return;
    const p = Math.min((t - t0) / 800, 1);
    el.textContent = `${sinal}${Math.round(alvo * (1 - (1 - p) ** 3))}`;
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

export function blocoTreinou(r, titulos) {
  const lista = treinouHoje(r.itens);
  if (!lista.length) return '';
  return `<section class="card pilha-sm"><h2>O que você treinou hoje</h2>
    <ul class="lista-simples">${lista.map((x) => `<li><strong>${esc(titulos.get(x.habilidade) || x.habilidade)}</strong>:
      ${x.acertos} de ${x.total} certas</li>`).join('')}</ul></section>`;
}

export function blocoRevisar(r) {
  const rev = paraRevisar(r.itens, r.tipo, hoje());
  if (!rev) return '';
  const dia = SEMANA[parseDia(rev.quando).getDay()];
  return `<section class="card pilha-sm"><h2>Para revisar</h2>
    <p>${plural(rev.quantidade, 'questão volta', 'questões voltam')} amanhã (${dia}) na sua revisão.
    <span class="suave">Errar não tira nada: é assim que a memória fixa.</span></p></section>`;
}

// Com roteiro (item 9, prévia aprovada em 25/12/2026), toda parte da tela abaixo do topo entra na sequência.
// O cartão do troféu que acabou de pousar fica de fora: ele já está à vista.
export function esconderPartes(container, roteiro) {
  if (roteiro) {
    [...container.querySelectorAll('.tela-ceu > *')].slice(1)
      .filter((el) => !el.classList.contains('trofeu-pousou')).forEach((el) => el.classList.add('recompensa'));
  }
  const itens = [...container.querySelectorAll('.recompensa')];
  itens.forEach((el) => el.classList.add('recompensa--espera'));
  return itens;
}

// Rola só o necessário para a parte ficar inteira na tela (ou o começo dela, se for mais alta que a tela).
function rolarAte(el) {
  const { top, bottom } = el.getBoundingClientRect();
  const margem = 72; // o título fixo no alto
  if (top < margem) scrollBy({ top: top - margem, behavior: 'smooth' });
  else if (bottom + 24 > innerHeight) scrollBy({ top: Math.min(bottom + 24 - innerHeight, top - margem), behavior: 'smooth' });
}

// Mostra cada `.recompensa` em sequência; um toque mostra todas. Sem animação (desligada, reduzir movimento ou
// modo leve), todas de uma vez. `antes` segura a sequência (os baús abrem primeiro). Com `roteiro`, a tela rola
// sozinha até cada parte, que vibra ao entrar (só o celular vibra), e termina nos botões.
export async function revelarRecompensas(container, tipoSessao, { roteiro = false, antes } = {}) {
  const tela = container.querySelector('.tela-ceu');
  const itens = esconderPartes(container, roteiro);
  await antes?.();
  if (tela && !tela.isConnected) return; // o aluno saiu enquanto o baú estava aberto
  const sessao = { tipo: tipoSessao };
  const mostrar = (el, animar) => {
    el.classList.remove('recompensa--espera');
    if (el.dataset.som) tocarSe(sessao, el.dataset.som);
    else if (roteiro && animar && !el.classList.contains('resultado-fim') && vibracaoPermitida(sessao)) vibrar('parte');
    if (el.hasAttribute('data-festa')) confete(); // F7.1: só nos momentos grandes
    if (!animar) return;
    el.querySelectorAll('.indicador strong').forEach(contar);
    const xp = el.querySelector('.indicador--xp');
    if (!xp) return;
    xp.classList.add('indicador--brilha');
    if (!xp.dataset.voou) {
      xp.dataset.voou = '1';
      const est = document.createElement('span');
      est.className = 'estrela-xp';
      est.setAttribute('aria-hidden', 'true');
      est.innerHTML = ICONES.estrela;
      xp.appendChild(est);
      setTimeout(() => est.remove(), 900);
    }
  };
  if (festaParada()) { itens.forEach((el) => mostrar(el, false)); return; }
  let fila = [...itens];
  const toques = ['pointerdown', 'wheel', 'keydown'];
  const soltar = () => toques.forEach((t) => removeEventListener(t, pular));
  const pular = () => { soltar(); fila.forEach((el) => mostrar(el, false)); fila = []; };
  toques.forEach((t) => addEventListener(t, pular, { passive: true }));
  container.addEventListener('click', pular, { once: true });
  const saiu = () => (tela ? !tela.isConnected : !container.isConnected);
  const proximo = () => {
    if (saiu() || !fila.length) { soltar(); return; }
    const el = fila.shift();
    if (!roteiro) { mostrar(el, true); setTimeout(proximo, 500); return; }
    rolarAte(el);
    setTimeout(() => {
      if (saiu() || !el.classList.contains('recompensa--espera')) { soltar(); return; } // saiu ou já pulou
      mostrar(el, true);
      setTimeout(proximo, 1150); // ritmo calmo
    }, 280);
  };
  if (roteiro) setTimeout(proximo, 700);
  else proximo();
}
