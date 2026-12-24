// Visual do app (V6): marca <html data-visual="..."> (tokens-*.css e visual-*.css leem a marca),
// cor da barra do navegador, ícones da barra de baixo e palavras próprias de cada visual.
// Constelação ('ceu') para todos; Caderno e Arquipélago só no app de teste (repaginação P1e).
import { lerVisual, visuaisLiberados } from '../db/preferencias.js';
import { ICONES_CEU } from './icones-ceu.js';
import { ICONES_CADERNO, ICONES_ARQUIPELAGO } from './icones-visuais.js';

export const VISUAIS = {
  ceu: { nome: 'Constelação', corBarra: '#0b1240', icones: ICONES_CEU },
  caderno: { nome: 'Caderno de campo', corBarra: '#fdfaf0', icones: ICONES_CADERNO },
  arquipelago: { nome: 'Arquipélago', corBarra: '#0284c7', icones: ICONES_ARQUIPELAGO }
};

const PALAVRAS = {
  ceu: { niveis: ['Faísca', 'Cometa', 'Estrela', 'Constelação', 'Galáxia'], voltar: 'Voltar ao céu', mapa: 'Mapa do ano' },
  caderno: { niveis: ['Rabisco', 'Esboço', 'Desenho', 'Projeto', 'Obra-prima'], voltar: 'Fechar o caderno', mapa: 'Sumário' },
  arquipelago: { niveis: ['Náufrago', 'Explorador', 'Navegador', 'Capitão', 'Almirante'], voltar: 'Voltar à ilha', mapa: 'Mapa do ano' }
};

export const visualAtual = () => lerVisual(visuaisLiberados());

// Palavra do visual atual (ou do visual pedido). Ex.: palavra('voltar').
export function palavra(chave, visual = visualAtual()) {
  return (PALAVRAS[visual] || PALAVRAS.ceu)[chave];
}

// Nome do nível no visual: os 10 níveis viram 5 nomes, 2 níveis cada (guia V6.1).
export function nomeDoNivel(nivel, visual = visualAtual()) {
  const nomes = palavra('niveis', visual);
  const i = Math.min(nomes.length - 1, Math.max(0, Math.ceil(nivel / 2) - 1));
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
