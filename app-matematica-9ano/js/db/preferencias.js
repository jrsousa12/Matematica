// Preferências guardadas no aparelho (localStorage): não entram na exportação nem no backup.
// Celular compartilhado: as de chaveDoAluno() são de cada aluno; as de chave() (voz, modo leve, notificação) são do aparelho.
// Tamanho da letra ('normal', 'grande' ou 'maior'), escolhido no Perfil (js/ui/ajustes.js).
import { chave, EM_TESTE } from '../util/ambiente.js';
import { chaveDoAluno } from '../util/aluno-ativo.js';

const CHAVE_LETRA = chaveDoAluno('mat9_letra');
export const TAMANHOS_LETRA = ['normal', 'grande', 'maior'];

export function lerLetra() {
  try {
    const v = localStorage.getItem(CHAVE_LETRA);
    return TAMANHOS_LETRA.includes(v) ? v : 'normal';
  } catch (e) {
    return 'normal';
  }
}

export function gravarLetra(valor) {
  const v = TAMANHOS_LETRA.includes(valor) ? valor : 'normal';
  try { localStorage.setItem(CHAVE_LETRA, v); } catch (e) { /* navegador sem armazenamento: vale só nesta visita */ }
  return v;
}

// Visual do app (V6): 'ceu' (Constelação) e 'arquipelago' (só no app de teste desde a P1e).
const CHAVE_VISUAL = chaveDoAluno('mat9_visual');
export const VISUAL_PADRAO = 'ceu';
export const IDS_VISUAIS = ['ceu', 'arquipelago']; // os mesmos de VISUAIS em js/ui/visual.js
// Repaginação P1e: Arquipélago só no app de teste; no principal, só a Constelação. A escolha antiga
// fica guardada (não é apagada), sem uso. Quem tinha o Caderno de campo (excluído em 25/12/2026) abre na Constelação.
export const visuaisLiberados = (teste = EM_TESTE) => (teste ? IDS_VISUAIS : [VISUAL_PADRAO]);

export function lerVisual(disponiveis = [VISUAL_PADRAO]) {
  try {
    const v = localStorage.getItem(CHAVE_VISUAL);
    return disponiveis.includes(v) ? v : VISUAL_PADRAO;
  } catch (e) {
    return VISUAL_PADRAO;
  }
}

export function gravarVisual(valor, disponiveis = [VISUAL_PADRAO]) {
  const v = disponiveis.includes(valor) ? valor : VISUAL_PADRAO;
  try { localStorage.setItem(CHAVE_VISUAL, v); } catch (e) { /* vale só nesta visita */ }
  return v;
}

// Aviso único "Novos visuais: quer conhecer?" (Etapa 2 do V6, parte C): aparece na Início até o aluno
// tocar em "Conhecer" ou "Agora não". Não aparece para quem já escolheu um visual em Configurações.
const CHAVE_AVISO_VISUAIS = chaveDoAluno('mat9_aviso_visuais');

export function mostrarAvisoVisuais(teste = EM_TESTE) {
  if (!teste) return false; // P1e: no principal só há a Constelação
  try {
    return localStorage.getItem(CHAVE_AVISO_VISUAIS) !== 'visto' && localStorage.getItem(CHAVE_VISUAL) === null;
  } catch (e) {
    return false;
  }
}

export function marcarAvisoVisuais() {
  try { localStorage.setItem(CHAVE_AVISO_VISUAIS, 'visto'); } catch (e) { /* vale só nesta visita */ }
}

// Stories da Início (P3f): quais já foram vistos HOJE, no aparelho ({ id: 'AAAA-MM-DD' }). Valem só no dia e não entram no backup.
const CHAVE_STORIES = chaveDoAluno('mat9_stories_vistos');

export function lerStoriesVistos(dia) {
  try {
    const todos = JSON.parse(localStorage.getItem(CHAVE_STORIES) || '{}');
    return Object.fromEntries(Object.entries(todos).filter(([, d]) => d === dia));
  } catch {
    return {};
  }
}

export function gravarStoriesVistos(vistos) {
  try { localStorage.setItem(CHAVE_STORIES, JSON.stringify(vistos)); } catch { /* vale só nesta visita */ }
}

// Curiosidade do dia: o dia em que o aluno fechou o aviso do astronauta. Não entra no backup.
const CHAVE_CURIOSIDADE = chaveDoAluno('mat9_curiosidade_vista');
export function curiosidadeVista(dia) {
  try { return localStorage.getItem(CHAVE_CURIOSIDADE) === dia; } catch { return false; }
}
export function marcarCuriosidadeVista(dia) {
  try { localStorage.setItem(CHAVE_CURIOSIDADE, dia); } catch { /* vale só nesta visita */ }
}

// Passagem (P1e): no principal, quem tinha escolhido Caderno ou Arquipélago vê uma vez "o app ganhou um visual novo".
const CHAVE_AVISO_PASSAGEM = chaveDoAluno('mat9_aviso_passagem');

export function mostrarAvisoPassagem(teste = EM_TESTE) {
  if (teste) return false;
  try {
    const antigo = localStorage.getItem(CHAVE_VISUAL);
    return ['caderno', 'arquipelago'].includes(antigo) && localStorage.getItem(CHAVE_AVISO_PASSAGEM) !== 'visto';
  } catch {
    return false;
  }
}

export function marcarAvisoPassagem() {
  try { localStorage.setItem(CHAVE_AVISO_PASSAGEM, 'visto'); } catch { /* vale só nesta visita */ }
}

// Ajustes de Configurações (V6.2b e V6.8): som, vibração, animações (ligados por padrão), alto contraste e
// notificação de versão nova (desligados).
// Guardados como 'sim' ou 'nao' no aparelho; não entram na exportação.
export const PREFERENCIAS = {
  som: { chave: chaveDoAluno('mat9_som'), padrao: true },
  vibracao: { chave: chaveDoAluno('mat9_vibracao'), padrao: true },
  animacoes: { chave: chaveDoAluno('mat9_animacoes'), padrao: true },
  contraste: { chave: chaveDoAluno('mat9_contraste'), padrao: false },
  espacamento: { chave: chaveDoAluno('mat9_espacamento'), padrao: false }, // F2.2: mais espaço entre letras, palavras e linhas
  lerSozinho: { chave: chaveDoAluno('mat9_ler_sozinho'), padrao: false }, // F2.1: lê o enunciado ao abrir a questão (nunca no simulado)
  notificacao: { chave: chave('mat9_notificacao'), padrao: false } // versão nova por notificação (js/ui/notificacao-versao.js)
};

export function lerPreferencia(nome) {
  const { chave, padrao } = PREFERENCIAS[nome];
  try {
    const v = localStorage.getItem(chave);
    return v === 'sim' ? true : v === 'nao' ? false : padrao;
  } catch (e) {
    return padrao;
  }
}

export function gravarPreferencia(nome, ligado) {
  try { localStorage.setItem(PREFERENCIAS[nome].chave, ligado ? 'sim' : 'nao'); } catch (e) { /* vale só nesta visita */ }
  return Boolean(ligado);
}

// Tema (F1.2): 'auto' segue o celular (padrão), 'claro' ou 'escuro'. Vale para todos os visuais (decisão de 12/12/2026).
const CHAVE_TEMA = chaveDoAluno('mat9_tema');
export const TEMAS = ['auto', 'claro', 'escuro'];

export function lerTema() {
  try {
    const v = localStorage.getItem(CHAVE_TEMA);
    return TEMAS.includes(v) ? v : 'auto';
  } catch (e) {
    return 'auto';
  }
}

export function gravarTema(valor) {
  const v = TEMAS.includes(valor) ? valor : 'auto';
  try { localStorage.setItem(CHAVE_TEMA, v); } catch (e) { /* vale só nesta visita */ }
  return v;
}

// Céu da Constelação (P1c): 'escuro' (padrão, sempre estrelado) ou 'dia-noite' (claro das 6h às 18h).
const CHAVE_CEU = chaveDoAluno('mat9_ceu');
const MODOS_CEU = ['escuro', 'dia-noite']; // os mesmos de js/motor/ceu-hora.js

export function lerCeu() {
  try {
    const v = localStorage.getItem(CHAVE_CEU);
    return MODOS_CEU.includes(v) ? v : 'escuro';
  } catch (e) {
    return 'escuro';
  }
}

export function gravarCeu(valor) {
  const v = MODOS_CEU.includes(valor) ? valor : 'escuro';
  try { localStorage.setItem(CHAVE_CEU, v); } catch (e) { /* vale só nesta visita */ }
  return v;
}

// F2.1: nome da voz escolhida para "Ouvir o texto" ('' = a mais natural que o aparelho tiver).
export function lerNomeVoz() {
  try { return localStorage.getItem(chave('mat9_voz')) || ''; } catch { return ''; }
}

export function gravarNomeVoz(nome) {
  try { if (nome) localStorage.setItem(chave('mat9_voz'), nome); else localStorage.removeItem(chave('mat9_voz')); } catch { /* sem armazenamento */ }
}

// Modo leve (P1d): escolha do aluno ('auto', padrão, ou 'completo': animações completas mesmo em celular lento)
// e o resultado da última medição de fluidez (js/ui/modo-leve.js), para o modo leve valer logo ao abrir.
const CHAVE_MODO_LEVE = chave('mat9_modo_leve');
const CHAVE_LENTO = chave('mat9_lento_medido');

export function lerModoLeve() {
  try { return localStorage.getItem(CHAVE_MODO_LEVE) === 'completo' ? 'completo' : 'auto'; } catch { return 'auto'; }
}

export function gravarModoLeve(valor) {
  const v = valor === 'completo' ? 'completo' : 'auto';
  try { localStorage.setItem(CHAVE_MODO_LEVE, v); } catch { /* vale só nesta visita */ }
  return v;
}

export function lerLentoMedido() {
  try { return localStorage.getItem(CHAVE_LENTO) === 'sim'; } catch { return false; }
}

export function gravarLentoMedido(lento) {
  try { localStorage.setItem(CHAVE_LENTO, lento ? 'sim' : 'nao'); } catch { /* vale só nesta visita */ }
}
