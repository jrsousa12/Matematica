// Céu da Constelação (repaginação P1c): marca <html data-ceu="dia"> quando o aluno escolheu "dia e noite"
// e é dia (css/ceu-dia.css lê a marca). Confere a hora a cada minuto e ao voltar ao app.
// Também o cartão "Céu" de Configurações (só aparece no visual Constelação).
import { lerCeu, gravarCeu } from '../db/preferencias.js';
import { ceuDoMomento } from '../motor/ceu-hora.js';

const COR_BARRA = { dia: '#8fd3ff', noite: '#0b1240' };
const OPCOES = [
  ['escuro', 'Céu escuro', 'Sempre estrelado.'],
  ['dia-noite', 'Dia e noite', 'Claro das 6h às 18h e estrelado à noite.']
];

export function aplicarCeu(modo = lerCeu(), data = new Date()) {
  const raiz = document.documentElement;
  const momento = ceuDoMomento(modo, data);
  if (momento === 'dia') raiz.dataset.ceu = 'dia';
  else delete raiz.dataset.ceu;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && raiz.dataset.visual === 'ceu') meta.setAttribute('content', COR_BARRA[momento]);
  return momento;
}

let relogio = null;
export function ligarRelogioCeu() {
  if (relogio) return;
  relogio = setInterval(() => aplicarCeu(), 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) aplicarCeu(); });
}

export function cartaoCeu(visual) {
  if (visual !== 'ceu') return '';
  const atual = lerCeu();
  return `<section class="card pilha-sm">
    <h2>Céu</h2>
    <p class="pequeno suave">O fundo do Início, do Mapa e do Perfil.</p>
    <div class="opcoes-letra" role="group" aria-label="Céu">
      ${OPCOES.map(([v, nome]) => `<button type="button" class="botao botao--secundario botao--compacto"
        data-ceu="${v}" aria-pressed="${v === atual}">${nome}</button>`).join('')}
    </div>
    <p class="pequeno suave" id="ceu-explica">${OPCOES.find(([v]) => v === atual)[2]}</p>
  </section>`;
}

export function ligarCartaoCeu(container) {
  const botoes = container.querySelectorAll('button[data-ceu]');
  botoes.forEach((botao) => botao.addEventListener('click', () => {
    const v = gravarCeu(botao.dataset.ceu);
    aplicarCeu(v);
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    container.querySelector('#ceu-explica').textContent = OPCOES.find(([o]) => o === v)[2];
  }));
}
