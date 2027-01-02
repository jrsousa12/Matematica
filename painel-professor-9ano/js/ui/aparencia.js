// Claro, escuro ou como o aparelho. A escolha fica no banco do painel.
import { db } from '../db/schema.js';
import { criarDobra } from './dobra.js';

export const TEMAS = { auto: 'Como o aparelho', claro: 'Claro', escuro: 'Escuro' };
const escuroDoAparelho = () => window.matchMedia('(prefers-color-scheme: dark)');
let escolha = 'auto';

function pintar() {
  const escuro = escolha === 'escuro' || (escolha === 'auto' && escuroDoAparelho().matches);
  document.documentElement.dataset.tema = escuro ? 'escuro' : 'claro';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', escuro ? '#0e1017' : '#f5f6f9');
}

export async function aplicarTema() {
  escolha = (await db.config.get('tema'))?.value ?? 'auto';
  escuroDoAparelho().addEventListener('change', pintar);
  pintar();
}

// O cartão "Aparência" das Configurações.
const frase = () => `Tema: ${TEMAS[escolha].toLowerCase()}`;

export function cartaoAparencia() {
  const s = criarDobra('cartao-aparencia', 'Aparência', frase(), `<div class="filtros"><label>Tema<select id="sel-tema">${Object.entries(TEMAS)
    .map(([id, nome]) => `<option value="${id}" ${id === escolha ? 'selected' : ''}>${nome}</option>`).join('')}</select></label></div>`);
  s.querySelector('select').addEventListener('change', async (e) => {
    escolha = e.target.value;
    pintar();
    s.querySelector('summary small').textContent = frase();
    await db.config.put({ key: 'tema', value: escolha });
  });
  return s;
}
