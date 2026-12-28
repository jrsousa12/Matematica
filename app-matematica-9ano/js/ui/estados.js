// Estados especiais (V6.9): carregando, erro, sem internet, jogo fechado, conteúdo novo e "nada por aqui", cada um com o
// astronauta numa pose e uma frase que orienta o que fazer. Enquanto a pose não foi lida (ou se faltar), fica o desenho pequeno.

import { ponta } from './ceu-mapa.js';
import { esc, toast } from './comum.js';
import { carregarPose, htmlMascote, poseLida } from './mascote.js';
import { afinar } from './traco-fino.js';

const traco = 'stroke="var(--ic-contorno, currentColor)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const amarelo = 'var(--ic-amarelo, currentColor)';

const DESENHOS = {
  carregando: () => `<polygon class="estado__gira" points="${ponta(40, 40, 22)}" fill="${amarelo}" ${traco}/>`,
  erro: () => `<polygon points="${ponta(40, 44, 22)}" fill="var(--ic-cinza, currentColor)" ${traco}/>
    <path d="M30 62l-4 10M50 62l4 10" ${traco} fill="none"/><path d="M34 46q6-6 12 0" fill="none" ${traco}/>`,
  vazio: () => `<circle cx="40" cy="40" r="26" fill="none" stroke="var(--ic-cinza, currentColor)" stroke-width="3" stroke-dasharray="4 6"/>
    <polygon points="${ponta(40, 40, 9)}" fill="${amarelo}" ${traco}/>`,
  offline: () => `<path d="M20 52a12 12 0 0 1 4-23 16 16 0 0 1 30-2 12 12 0 0 1 6 25z" fill="var(--ic-cinza, currentColor)" ${traco}/>
    <path d="M18 18l44 44" ${traco}/>`,
  novo: () => `<path d="M10 66l30-24M8 54l24-18" stroke="var(--ic-ciano, currentColor)" stroke-width="5" stroke-linecap="round"/>
    <polygon points="${ponta(50, 32, 16)}" fill="${amarelo}" ${traco}/>`
};

export const desenhoEstado = (tipo) => `<svg class="estado__desenho" viewBox="0 0 80 80" aria-hidden="true">${afinar((DESENHOS[tipo] || DESENHOS.vazio)())}</svg>`;

const POSE = { carregando: 'caminhando', erro: 'surpreso', offline: 'flutuando', fechado: 'relogio', vazio: 'vitoria' };

const htmlAstro = (texto) => `<span class="estado__astro">${htmlMascote(texto, 'mascote--respira')}</span>`;

// Pose já lida: sai pronta. Ainda não: sai o desenho pequeno, trocado pelo astronauta quando o arquivo chegar.
function figura(tipo) {
  const pose = POSE[tipo];
  if (!pose) return desenhoEstado(tipo);
  if (poseLida(pose)) return htmlAstro(poseLida(pose));
  carregarPose(pose).then((texto) => {
    if (texto) document.querySelectorAll(`[data-estado-pose="${pose}"]`).forEach((e) => { e.outerHTML = htmlAstro(texto); });
  });
  return `<span data-estado-pose="${pose}">${desenhoEstado(tipo)}</span>`;
}

// Lê as poses no início, para o aviso de erro ou de falta de internet já sair com o astronauta.
export const prepararEstados = () => Promise.all(Object.values(POSE).map(carregarPose));

// { titulo, frase, acao: { texto, href } }
export function htmlEstado(tipo, { titulo = '', frase = '', acao = null } = {}) {
  return `<div class="estado estado--${tipo}" role="${tipo === 'erro' ? 'alert' : 'status'}">
    ${figura(tipo)}
    ${titulo ? `<h2>${titulo}</h2>` : ''}${frase ? `<p class="suave">${frase}</p>` : ''}
    ${acao ? `<a class="botao" href="${acao.href}">${acao.texto}</a>` : ''}</div>`;
}

export const htmlCarregando = () => htmlEstado('carregando', { frase: 'Carregando...' });

export const htmlErro = () => htmlEstado('erro', { titulo: 'Algo deu errado',
  frase: 'Seu progresso está salvo. Tente voltar ao início.', acao: { texto: 'Voltar ao início', href: '#/home' } });

// Falha ao abrir uma tela: sem internet, a parte que falta ainda não foi baixada; com internet, é defeito.
export const htmlFalha = () => (navigator.onLine === false ? htmlEstado('offline', { titulo: 'Sem internet agora',
  frase: 'Esta parte ainda não foi baixada neste celular. Ligue a internet uma vez e tente de novo.',
  acao: { texto: 'Voltar ao início', href: '#/home' } }) : htmlErro());

// Jogo sem nada liberado (os 5 jogos usam o mesmo aviso).
export const htmlJogoFechado = (jogo) => `<div class="pilha"><h1 class="sr">${esc(jogo.titulo)}</h1><section class="card">${htmlEstado('fechado', { titulo: 'Este jogo abre em breve',
  frase: 'Ele usa o que você já estudou. Volte quando o professor liberar mais habilidades.',
  acao: { texto: 'Voltar aos jogos', href: '#/jogos' } })}</section></div>`;

// Avisos de internet (o app funciona sem internet). O aviso de versão nova fica em aviso-versao.js.
export function observarRedeEAtualizacao() {
  window.addEventListener('offline', () => toast('Sem internet. Tudo continua funcionando; seu progresso fica salvo.', 4000));
  window.addEventListener('online', () => toast('Internet de volta.'));
}
