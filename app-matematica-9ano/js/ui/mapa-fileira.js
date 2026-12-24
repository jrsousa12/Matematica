// Fileira de bimestres e total de estrelas do Mapa (P7a). Um bimestre por vez; o padrão é o da habilidade de agora.

import { contagemBimestre } from '../motor/ceu.js';
import { NOME_BIMESTRE } from './comum.js';
import { ICONES } from './icones.js';

// Bimestre que abre sozinho: o da habilidade atual; senão o primeiro com habilidade aberta; senão o 1º.
export function bimestrePadrao(bimestres, atual) {
  const dela = bimestres.find((b) => b.habilidades.some((h) => h.codigo === atual));
  const aberto = bimestres.find((b) => b.habilidades.some((h) => h.aberta));
  return (dela ?? aberto ?? bimestres[0]).numero;
}

export function htmlTotal(bimestres) {
  const c = bimestres.map((b) => contagemBimestre(b.habilidades));
  const acesas = c.reduce((s, x) => s + x.acesas, 0);
  const total = c.reduce((s, x) => s + x.total, 0);
  const pct = total ? Math.round((acesas / total) * 100) : 0;
  return `<div class="mapa-total"><span>${acesas} de ${total} estrelas</span>
    <span class="mapa-total__barra" aria-hidden="true"><i style="width:${pct}%"></i></span></div>`;
}

export function htmlFileira(bimestres, escolhido) {
  return `<div class="fileira-bim" role="group" aria-label="Bimestre">${bimestres.map((b) => {
    const c = contagemBimestre(b.habilidades);
    const nome = NOME_BIMESTRE[b.numero] || `Bimestre ${b.numero}`;
    const info = c.abertas ? `${c.acesas}/${c.total}` : ICONES.cadeado;
    return `<button type="button" class="chip-bim" style="--bim: var(--bim-${b.numero}, var(--cor-primaria))" data-bim="${b.numero}"
      aria-pressed="${b.numero === escolhido}" aria-label="${nome}${c.abertas ? `, ${c.acesas} de ${c.total} acesas` : ', fechado'}">
      <b aria-hidden="true">${b.numero}º</b><span aria-hidden="true">${info}</span></button>`;
  }).join('')}</div>`;
}
