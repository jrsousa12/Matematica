// Telas de questão nos três formatos (Fase 3, parte 3e): múltipla escolha, verdadeiro ou falso e numérica
// digitada (teclado na tela). Só monta HTML e liga os botões; quem corrige é motor/sessao.js.

import { textoFonte } from '../motor/fonte.js';
import { desenhar } from '../figuras/figuras.js';
import { ICONES } from './icones.js';
import { ligarTecladoFisico } from './teclado-fisico.js';
import { botaoOuvir } from './voz.js';
import { LETRAS, respostaDada } from '../motor/avaliar.js';
import { esc } from './comum.js';
import { botaoPassos } from './passos.js';
import { htmlImagem } from './imagem-ampliar.js';
import { EH_NOVO_TIPO, corpoNovoTipo, ligarNovoTipo, marcarNovoTipo } from './questao-tipos.js';
import { htmlBotaoAviso } from './aviso-erro.js';

export const TECLAS = [
  ['7', '7'], ['8', '8'], ['9', '9'], ['apagar', 'Apagar'],
  ['4', '4'], ['5', '5'], ['6', '6'], ['-', '−'],
  ['1', '1'], ['2', '2'], ['3', '3'], [',', ','],
  ['0', '0'], ['/', '/']
];

function figura(q) {
  if (q.imagem) return htmlImagem(q); // imagem do Gemini (SVG publicado), Fase 6
  if (!q.figura) return '';
  const f = desenhar(q.figura);
  if (f.svg) return `<figure class="figura">${f.svg}</figure>`;
  return f.descricao ? `<p class="pequeno suave">Figura: ${f.descricao}</p>` : '';
}

function multipla(q) {
  return `<ul class="alternativas" role="list">${q.alternativas.map((alt, i) => `
    <li><button class="alternativa" data-indice="${i}" data-valor="${LETRAS[i]}">
      <span class="alternativa__letra" aria-hidden="true">${LETRAS[i]}</span>
      <span><span class="sr">Alternativa ${LETRAS[i]}: </span>${alt}</span>
    </button></li>`).join('')}</ul>
    <p class="pequeno suave dica-teclado">No computador, você também pode apertar ${q.alternativas.length === 5 ? 'A, B, C, D ou E' : 'A, B, C ou D'}.</p>`;
}

function verdadeiroFalso() {
  return `<ul class="alternativas alternativas--vf" role="list">${[['V', 'Verdadeiro'], ['F', 'Falso']].map(([v, t]) => `
    <li><button class="alternativa" data-valor="${v}">
      <span class="alternativa__letra" aria-hidden="true">${v}</span><span>${t}</span>
    </button></li>`).join('')}</ul>
    <p class="pequeno suave dica-teclado">No computador, você também pode apertar V ou F.</p>`;
}

export function digitada(q) {
  const dica = q.forma === 'decimal' ? 'Escreva na forma decimal, com vírgula.'
    : q.forma === 'fracao_irredutivel' ? 'Escreva como fração simplificada, por exemplo 3/4.'
      : 'Use o teclado. Frações: 3/4. Decimais: com vírgula.';
  return `<div class="digitada pilha-sm">
    <label class="sr" for="digitado">Sua resposta</label>
    <input id="digitado" class="visor" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false"
      placeholder="Sua resposta">
    <p class="pequeno suave" id="dica-digitada">${dica}</p>
    <div class="teclado" role="group" aria-label="Teclado numérico">${TECLAS.map(([t, rotulo]) => `
      <button type="button" class="tecla tecla--${t === 'apagar' ? 'apagar' : (t === '0' || t === '/') ? 'larga' : 'num'}"
        data-tecla="${t}" ${t === 'apagar' ? 'aria-label="Apagar"' : ''}>${rotulo}</button>`).join('')}</div>
    <button class="botao" id="conferir">Conferir</button>
    <p class="pequeno suave dica-teclado">No computador, digite a resposta e aperte Enter.</p>
  </div>`;
}

// Só a figura e o enunciado (revisão das erradas no fim do simulado).
export const enunciadoQuestao = (q) => `${figura(q)}<div class="enunciado">${q.enunciado}</div>`;

// O alto-falante (F2.1) lê só o enunciado ([data-falar]), nunca as alternativas.
export function corpoQuestao(q) {
  const formato = EH_NOVO_TIPO(q.tipo) ? corpoNovoTipo(q) : q.tipo === 'numerica' ? digitada(q) : q.tipo === 'verdadeiro_falso' ? verdadeiroFalso() : multipla(q);
  return `${figura(q)}<div class="enunciado-linha"><div class="enunciado" data-falar>${q.enunciado}</div>${botaoOuvir('Ouvir o enunciado')}</div>${formato}`;
}

// Liga os controles do formato. aoResponder(bruto) devolve uma Promise; a resposta fica travada enquanto ela corre.
export function ligarQuestao(container, q, aoResponder, aoToque = () => {}) {
  let travada = false;
  const enviar = async (bruto) => {
    if (travada) return;
    travada = true;
    const ok = await aoResponder(bruto);
    if (ok === false) travada = false; // texto digitado inválido: pode tentar de novo
  };
  if (EH_NOVO_TIPO(q.tipo)) { ligarNovoTipo(container, q, enviar); return; }
  ligarTecladoFisico(container, q);
  if (q.tipo === 'numerica') {
    const campo = container.querySelector('#digitado');
    container.querySelectorAll('[data-tecla]').forEach((b) => b.addEventListener('click', () => {
      if (travada) return;
      aoToque();
      const t = b.dataset.tecla;
      campo.value = t === 'apagar' ? campo.value.slice(0, -1) : campo.value + t;
      campo.focus({ preventScroll: true });
    }));
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); container.querySelector('#conferir').click(); } });
    container.querySelector('#conferir').addEventListener('click', () => enviar(campo.value));
    return;
  }
  container.querySelectorAll('.alternativa').forEach((b) => b.addEventListener('click', () => { aoToque(); enviar(b.dataset.valor); }));
}

// Depois de corrigir: trava os controles e pinta certo e errado.
export function marcarCorrecao(container, q, bruto, correta, certa) {
  container.querySelectorAll('.alternativa, .tecla, #conferir').forEach((b) => { b.disabled = true; });
  container.querySelectorAll('.ordenar button, .par__escolha, .passo-inp, #confirmar-tipo').forEach((c) => { c.disabled = true; });
  if (marcarNovoTipo(container, q, bruto)) return;
  const campo = container.querySelector('#digitado');
  if (campo) { campo.readOnly = true; campo.classList.add(correta ? 'visor--certo' : 'visor--errado'); return; }
  const valorCerto = q.tipo === 'verdadeiro_falso' ? (q.correta ? 'V' : 'F') : q.correta;
  container.querySelector(`.alternativa[data-valor="${valorCerto}"]`)?.classList.add('alternativa--correta');
  if (!correta) container.querySelector(`.alternativa[data-valor="${bruto}"]`)?.classList.add('alternativa--errada');
}

// F10.9: "Fonte" recolhida, para quem quer saber de onde veio a questão (só na correção, nunca em prova).
const htmlFonte = (q) => {
  const t = textoFonte(q);
  return t ? `<details class="fonte pequeno suave"><summary>Fonte da questão</summary><p>${t}</p></details>` : '';
};

export function htmlFeedback(q, r, bruto, terminou, fala = '') {
  const titulo = r.segunda ? 'Acertou na 2ª tentativa!' : r.correta ? 'Muito bem!' : `A resposta certa é ${r.certa}.`;
  const extras = [];
  if (r.dominouAgora) extras.push(`<p class="feedback__extra"><span aria-hidden="true">${ICONES.medalha}</span> Habilidade dominada! Medalha de prata e +100 XP.</p>`);
  else if (r.medalhaNova) extras.push(`<p class="feedback__extra"><span aria-hidden="true">${ICONES.medalha}</span> Medalha de ${r.medalhaNova}!</p>`);
  return `<div class="pilha gaveta">
    <div class="feedback ${r.correta ? 'feedback--acerto' : 'feedback--erro'}">
      ${fala}
      <p class="feedback__titulo"><span class="feedback__selo" aria-hidden="true">${r.correta ? ICONES.certo : ICONES.errado}</span>
        <span class="feedback__texto">${titulo}</span> ${r.segunda ? '' : `<span class="feedback__xp">+${r.xp} XP</span>`}</p>
      ${r.correta ? `<p class="pequeno">${q.explicacao_acerto}</p>` : `<ol class="passos-erro pequeno">
        <li><strong>1. O que você respondeu:</strong> ${esc(respostaDada(q, bruto))}${r.motivo ? ` — ${r.motivo}` : ''}</li>
        <li><strong>2. O ponto-chave:</strong> ${q.explicacao_erro}</li>
      </ol>`}
      ${botaoPassos(q)}
      ${htmlFonte(q)}
      ${extras.join('')}
      ${htmlBotaoAviso(q)}
    </div>
    <button class="botao" id="proxima">${terminou ? 'Ver resultado' : r.correta ? 'Próxima questão' : 'Entendi'}</button>
  </div>`;
}
