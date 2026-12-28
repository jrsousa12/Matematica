// Visual do app (V6): marca <html data-visual="..."> (tokens-*.css e visual-*.css leem a marca),
// cor da barra do navegador, ícones da barra de baixo e palavras próprias de cada visual.
// Constelação ('ceu') para todos; Arquipélago só no app de teste (repaginação P1e). O Caderno de campo foi excluído em 25/12/2026.
import { lerVisual, visuaisLiberados } from '../db/preferencias.js';
import { iconeIlustrado } from './icones-ilustrados.js';
import { ICONES_ARQUIPELAGO } from './icones-visuais.js';

// Barra de baixo na Constelação: os mesmos desenhos de Praticar, Estudar e dos stories.
const BARRA_CEU = {
  inicio: iconeIlustrado('inicio'), mapa: iconeIlustrado('mapa'), raio: iconeIlustrado('raio'),
  livro: iconeIlustrado('licoes'), perfil: iconeIlustrado('perfil')
};

export const VISUAIS = {
  ceu: { nome: 'Constelação', corBarra: '#0b1240', icones: BARRA_CEU },
  arquipelago: { nome: 'Arquipélago', corBarra: '#0284c7', icones: ICONES_ARQUIPELAGO }
};

const PALAVRAS = {
  ceu: { niveis: ['Poeira', 'Faísca', 'Meteoro', 'Cometa', 'Lua', 'Planeta', 'Estrela', 'Gigante', 'Binárias', 'Constelação', 'Aglomerado', 'Nebulosa', 'Galáxia', 'Supernova', 'Universo'], voltar: 'Voltar ao céu', mapa: 'Mapa do ano' },
  arquipelago: { niveis: ['Náufrago', 'Remador', 'Jangadeiro', 'Grumete', 'Marujo', 'Explorador', 'Cartógrafo', 'Timoneiro', 'Navegador', 'Piloto', 'Imediato', 'Capitão', 'Comandante', 'Almirante', 'Lenda'], voltar: 'Voltar à ilha', mapa: 'Mapa do ano' }
};

export const visualAtual = () => lerVisual(visuaisLiberados());

// Palavra do visual atual (ou do visual pedido). Ex.: palavra('voltar').
export function palavra(chave, visual = visualAtual()) {
  return (PALAVRAS[visual] || PALAVRAS.ceu)[chave];
}

// Nome do nível no visual: um para cada um dos 15 níveis.
export function nomeDoNivel(nivel, visual = visualAtual()) {
  const nomes = palavra('niveis', visual);
  const i = Math.min(nomes.length - 1, Math.max(0, nivel - 1));
  return nomes[i];
}

export function aplicarVisual(visual = visualAtual()) {
  const dados = VISUAIS[visual] || VISUAIS.ceu;
  document.documentElement.dataset.visual = visual;
  const meta = document.querySelector('meta[name="theme-color"]');
  const dia = visual === 'ceu' && document.documentElement.dataset.ceu === 'dia';
  if (meta) meta.setAttribute('content', dia ? '#8fd3ff' : dados.corBarra);
  document.querySelectorAll('.barra-inferior a[data-aba]').forEach((a) => {
    const nome = { home: 'inicio', mapa: 'mapa', praticar: 'raio', estudar: 'livro', perfil: 'perfil' }[a.dataset.aba];
    const velho = a.querySelector('svg');
    if (!nome || !velho || !dados.icones[nome]) return;
    velho.outerHTML = dados.icones[nome];
  });
}
