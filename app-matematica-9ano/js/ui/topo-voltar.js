// Seta de voltar no topo, sempre no mesmo lugar, nas telas secundárias. Fora desta lista não aparece.

import { ICONES } from './icones.js';
import { habilidadeDa } from '../motor/abertas.js';

const DESTINOS = {
  caderno: 'praticar', contas: 'praticar', flashcards: 'praticar', jogos: 'praticar', labs: 'jogos/labs',
  glossario: 'estudar', colinhas: 'estudar', tabelas: 'estudar', extras: 'estudar',
  album: 'colecao', loja: 'perfil', habilidade: 'mapa', vespera: 'home', cartas: 'colecao', ranking: 'perfil', configuracoes: 'perfil', sobre: 'perfil', ligar: 'perfil', visual: 'configuracoes'
};

export function destinoDoVoltar(nome, params = []) {
  // Praticar e Estudar só têm volta nas telas de dentro (#/praticar/relampago, #/estudar/licoes)
  if (nome === 'praticar' && ['codigo', 'revisao'].includes(params[0])) return ''; // é a própria aba, com a janela do código
  if (nome === 'praticar' || nome === 'estudar') return params.length ? nome : '';
  if (nome === 'colecao') return params.length ? 'colecao' : 'perfil';
  if (nome === 'jogos' && params.length && params[0] !== 'labs') return 'jogos';
  if (nome === 'olimpiadas') return params.length ? 'olimpiadas' : 'praticar';
  if (nome === 'explicar') return `habilidade/${habilidadeDa(params[0])}`;
  return DESTINOS[nome] || '';
}

export function mostrarVoltar(nome, params) {
  const el = document.getElementById('topo-voltar');
  if (!el) return; // index.html antigo guardado no aparelho
  const destino = destinoDoVoltar(nome, params);
  el.hidden = !destino;
  if (!destino) return;
  el.setAttribute('href', `#/${destino}`);
  el.innerHTML = ICONES.voltar;
}
