// PIN opcional do painel (F11.1): guarda só o hash SHA-256 no aparelho (localStorage), nunca no Git.
import { chave } from '../util/ambiente.js';

const CHAVE = chave('painel_pin_hash');

async function hashPin(pin) {
  const bytes = new TextEncoder().encode(String(pin).trim());
  const buf = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const temPin = () => Boolean(localStorage.getItem(CHAVE));

export async function definirPin(pin) {
  const limpo = String(pin || '').trim();
  if (!/^\d{4,8}$/.test(limpo)) throw new Error('Use de 4 a 8 números para o PIN.');
  localStorage.setItem(CHAVE, await hashPin(limpo));
}

export function removerPin() {
  localStorage.removeItem(CHAVE);
}

export async function verificarPin(pin) {
  const salvo = localStorage.getItem(CHAVE);
  if (!salvo) return true;
  return (await hashPin(pin)) === salvo;
}

export function pedirPinSeNecessario() {
  if (!temPin()) return Promise.resolve();
  return new Promise((resolve) => {
    const ov = document.createElement('div');
    ov.className = 'projetor-tela';
    ov.innerHTML = `<div style="max-width:360px;margin:auto;display:grid;gap:0.75rem;">
      <h2>PIN do painel</h2>
      <p class="suave">Digite o PIN definido neste aparelho para abrir o painel.</p>
      <input id="pin-entrada" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="PIN (4 a 8 dígitos)" style="padding:0.65rem;font-size:1.1rem;border:1px solid #cbd5e1;border-radius:8px;">
      <p id="pin-erro" style="color:#dc2626;margin:0;"></p>
      <button type="button" class="botao" id="pin-entrar">Entrar</button>
    </div>`;
    document.body.appendChild(ov);
    const input = ov.querySelector('#pin-entrada');
    const tentar = async () => {
      if (await verificarPin(input.value)) { ov.remove(); resolve(); }
      else { ov.querySelector('#pin-erro').textContent = 'PIN incorreto.'; input.focus(); }
    };
    ov.querySelector('#pin-entrar').addEventListener('click', tentar);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') tentar(); });
    input.focus();
  });
}
