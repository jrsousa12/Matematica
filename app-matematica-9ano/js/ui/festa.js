// Festa nos momentos grandes (F7.1): confete quando sobe de nível, domina uma habilidade, bate o recorde, abre um
// baú ou ganha um troféu. Dois canhões disparam dos cantos de baixo e depois cai uma chuva lenta, com peças
// desenhadas do tema Matemática (prévia 2 aprovada em 25/12/2026, materiais/pranchas-confete/).
// Nada de confete a cada acerto, para não cansar. Fica parado com "Animações" desligadas, "reduzir movimento" ou modo leve.

const PECAS = 130;
const QUADROS = 48; // pontos do caminho de cada peça
const CORES = 6; // pares --confete-N (clara) e --confete-N-sombra, em css/tokens.css

export const festaParada = () => document.documentElement.dataset.animacoes === 'off'
  || document.documentElement.dataset.leve === 'on' // P1d: celular lento
  || matchMedia('(prefers-reduced-motion: reduce)').matches;

const traco = (d, largura, cor) => `<path d="${d}" fill="none" style="stroke:var(--${cor})" stroke-width="${largura}" stroke-linecap="round" stroke-linejoin="round"/>`;
const forma = (d, cor, extra = '') => `<path d="${d}" style="fill:var(--${cor})"${extra}/>`;
const desenho = (largura, altura, miolo, escala = 1) => ({ largura, altura, miolo, escala });
const sinal = (d) => desenho(16, 16, traco(d, 4.6, 'b') + traco(d, 2.4, 'a'), 1.45);

const ESTRELA = 'M8 0l2.3 5.2 5.7.6-4.3 3.8 1.2 5.6L8 12.3l-4.9 2.9 1.2-5.6L0 5.8l5.7-.6z';
const DESENHOS = [
  sinal('M8 3v10M3 8h10'), // mais
  sinal('M4 4l8 8M12 4l-8 8'), // vezes
  sinal('M3 8h10M8 3.5v.1M8 12.5v.1'), // dividir
  sinal('M3 5h10M6 5c0 5-1 7-2.5 8M10.5 5v6q0 2 2 1.5'), // pi
  sinal('M2.5 9l2.5-1 2.5 5L10.5 3H14'), // raiz
  desenho(10, 16, forma('M1 1h8v7H1z', 'a') + forma('M1 8h8v7H1z', 'b')), // papel dobrado
  desenho(10, 30, traco('M3 2C11 7-1 11 6 16S0 24 7 28', 3.4, 'a') + traco('M3 2C11 7-1 11 6 16', 1.2, 'b')), // serpentina
  desenho(16, 16, forma(ESTRELA, 'a') + forma('M8 0v12.3l-4.9 2.9 1.2-5.6L0 5.8l5.7-.6z', 'b', ' opacity=".55"')),
];

const entre = (a, b) => a + Math.random() * (b - a);
const posicao = (x, y, giro, vira) => `translate3d(${x}px,${y}px,0) rotate(${giro}deg) rotate3d(1,.35,0,${vira}deg)`;
const some = (t) => (t > 0.88 ? (1 - t) / 0.12 : 1);

function caminho(passo) {
  return Array.from({ length: QUADROS + 1 }, (_, k) => passo(k / QUADROS));
}

// Chuva: cai de cima balançando como papel.
function chuva(largura, altura) {
  const x = entre(0, largura), y0 = -entre(20, 90), fase = entre(0, 6.28), balanco = entre(10, 32), voltas = entre(1.5, 3), giro = entre(-280, 280);
  return caminho((t) => ({
    transform: posicao(x + Math.sin(fase + t * voltas * 6.28) * balanco, y0 + (altura + 40 - y0) * (t * 0.85 + t * t * 0.15), giro * t, t * voltas * 360),
    opacity: some(t),
  }));
}

// Canhão: sai de um canto de baixo, cruza a tela e desce flutuando.
function canhao(largura, altura, direita) {
  const x0 = direita ? largura + 6 : -6, y0 = altura - 30;
  const x1 = direita ? entre(-largura * 0.05, largura * 0.8) : entre(largura * 0.2, largura * 1.05);
  const y1 = entre(altura * 0.03, altura * 0.55);
  const subida = 0.2, fase = entre(0, 6.28), balanco = entre(8, 28), voltas = entre(1.5, 3), giro = entre(-360, 360);
  return caminho((t) => {
    let x, y;
    if (t < subida) {
      const u = 1 - (1 - t / subida) ** 3;
      x = x0 + (x1 - x0) * u;
      y = y0 + (y1 - y0) * u;
    } else {
      const u = (t - subida) / (1 - subida);
      x = x1 + (Math.sin(fase + u * voltas * 6.28) - Math.sin(fase)) * balanco;
      y = y1 + (altura + 30 - y1) * (u * u * 0.4 + u * 0.6);
    }
    return { transform: posicao(x, y, giro * t, t * voltas * 360), opacity: some(t) };
  });
}

function peca(i) {
  const { largura, altura, miolo, escala } = DESENHOS[i % DESENHOS.length];
  const cor = ((i * 5 + Math.floor(i / 7)) % CORES) + 1;
  const k = entre(0.7, 1.25) * escala;
  const p = document.createElement('span');
  p.style.setProperty('--a', `var(--confete-${cor})`);
  p.style.setProperty('--b', `var(--confete-${cor}-sombra)`);
  p.innerHTML = `<svg width="${largura * k}" height="${altura * k}" viewBox="0 0 ${largura} ${altura}">${miolo}</svg>`;
  return p;
}

// A camada vai no <body>: um cartão que se mexe (transform) prenderia o confete dentro dele.
export function confete() {
  if (festaParada()) return;
  const camada = document.createElement('div');
  camada.className = 'confete';
  camada.setAttribute('aria-hidden', 'true');
  document.body.appendChild(camada);
  const largura = camada.clientWidth, altura = camada.clientHeight;
  for (let i = 0; i < PECAS; i++) {
    const p = peca(i);
    const tiro = i % 2 === 0;
    camada.appendChild(p);
    p.animate(tiro ? canhao(largura, altura, i % 4 === 0) : chuva(largura, altura), {
      duration: tiro ? entre(3300, 4100) : entre(3000, 3900),
      delay: tiro ? entre(0, 250) : entre(500, 1400),
      fill: 'both',
    });
  }
  const tirar = () => camada.remove();
  addEventListener('hashchange', tirar, { once: true });
  setTimeout(tirar, 5500);
}
