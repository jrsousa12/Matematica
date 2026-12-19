// Festa nos momentos grandes (F7.1): confete curto quando sobe de nível, domina uma habilidade ou bate o recorde.
// Nada de confete a cada acerto, para não cansar. Fica parado com "Animações" desligadas, "reduzir movimento" ou modo leve.

const CORES = ['--cor-primaria', '--cor-sucesso', '--cor-alerta', '--cor-erro'];
const PECAS = 28;

export const festaParada = () => document.documentElement.dataset.animacoes === 'off'
  || document.documentElement.dataset.leve === 'on' // P1d: celular lento
  || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function confete(container) {
  if (festaParada()) return;
  const camada = document.createElement('div');
  camada.className = 'confete';
  camada.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < PECAS; i++) {
    const p = document.createElement('span');
    p.style.setProperty('--x', `${Math.round(Math.random() * 100)}%`);
    p.style.setProperty('--atraso', `${Math.round(Math.random() * 300)}ms`);
    p.style.setProperty('--giro', `${Math.round(Math.random() * 720 - 360)}deg`);
    p.style.background = `var(${CORES[i % CORES.length]})`;
    camada.appendChild(p);
  }
  container.appendChild(camada);
  setTimeout(() => camada.remove(), 2200);
}
