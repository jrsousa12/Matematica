// Desenho do brasão (prévia aprovada em 25/12/2026), em SVG, sem imagem. Cada nível mantém o anterior e
// acrescenta uma peça; a moldura é de bronze (1 a 6), prata (7 a 10) e ouro (11 a 15). Regras em js/motor/brasao.js.

const AM = '#ffd23f';
const K = '#0a0e33';

const FORMAS = {
  escudo: 'M100 42 148 58V100C148 134 126 155 100 167 74 155 52 134 52 100V58Z',
  hexagono: 'M100 40 153 71V134L100 165 47 134V71Z',
  redondo: 'M100 42a62 62 0 1 1-.1 0Z',
  cristal: 'M100 36 132 60 154 102 128 146 100 170 72 146 46 102 68 60Z',
  ogiva: 'M100 34C130 50 148 80 148 112L156 162 122 150 100 168 78 150 44 162 52 112C52 80 70 50 100 34Z'
};

const CORES = {
  anil: ['#4a3bc4', '#1b1160'],
  mar: ['#1fa7c9', '#0b4a73'],
  mata: ['#2fbf71', '#0c5a3d'],
  rubi: ['#f0567a', '#86163c'],
  sol: ['#ff9a3d', '#a53a1c'],
  noite: ['#3a3f63', '#07081a']
};

export const coresDoBrasao = (id) => CORES[id];

const L = 'fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"';

const SIMBOLOS = {
  pi: `<path d="M80 90Q86 84 94 85H122M93 87Q93 108 82 122M110 87V112Q110 124 121 118" ${L}/>`,
  raiz: `<path d="M76 106l9-4 11 22 13-42h17" ${L}/>`,
  triangulo: `<path d="M80 120V84L124 120Z M80 108h12v12" ${L}/>`,
  infinito: `<path d="M100 103c-7-10-13-14-20-14a14 14 0 0 0 0 28c7 0 13-4 20-14s13-14 20-14a14 14 0 0 1 0 28c-7 0-13-4-20-14" ${L}/>`,
  xis: `<path d="M83 87q10-2 16 16t18 16M117 87q-9 0-17 16t-17 16" ${L}/>`,
  foguete: `<path d="M100 76c14 10 16 28 10 40H90c-6-12-4-30 10-40ZM90 104 79 122l12-4M110 104l11 18-12-4" ${L}/><circle cx="100" cy="98" r="5" fill="${AM}"/><path d="M94 122l6 14 6-14Z" fill="${AM}"/>`,
  planeta: `<circle cx="100" cy="103" r="17" ${L}/><ellipse cx="100" cy="103" rx="31" ry="9" transform="rotate(-18 100 103)" fill="none" stroke="${AM}" stroke-width="5"/>`
};

function estrela(x, y, r, f = AM, p = 5, k = 0.45) {
  const d = [...Array(p * 2)].map((_, i) => {
    const a = (Math.PI * i) / p - Math.PI / 2;
    const q = i % 2 ? r * k : r;
    return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`;
  }).join('L');
  return `<path d="M${d}Z" fill="${f}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`;
}

const tr = `stroke="${K}" stroke-width="3" stroke-linejoin="round"`;
const espelhado = (s) => `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;

function gradiente(id, paradas) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${paradas.map((c, j) =>
    `<stop offset="${j / (paradas.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}

// O que fica atrás do escudo: brilho, raios, asas e ramos.
function fundo(n, i, metal) {
  let o = '';
  if (n >= 15) o += `<circle cx="100" cy="100" r="99" fill="url(#h${i})"/>`;
  if (n >= 13) {
    o += [...Array(16)].map((_, j) =>
      `<path d="M100 100 95 ${j % 2 ? 18 : 5}h10Z" fill="${AM}" opacity=".75" transform="rotate(${j * 22.5} 100 100)"/>`).join('');
  }
  if (n >= 8) {
    const penas = n >= 10 ? [[6, 66], [12, 88], [22, 108], [32, 126]] : [[24, 82], [30, 102], [38, 120]];
    o += espelhado(penas.map(([x, y]) =>
      `<path d="M70 ${y + 4}C48 ${y - 4} 26 ${y - 12} ${x} ${y - 20}C${x + 4} ${y + 4} ${x + 28} ${y + 18} 70 ${y + 22}Z" fill="${metal}" ${tr}/>`).join(''));
  }
  if (n >= 5) {
    o += espelhado(`<path d="M80 172C44 164 30 136 32 108" fill="none" stroke="#2f9e5b" stroke-width="4" stroke-linecap="round"/>`
      + [[34, 116], [37, 132], [44, 146], [54, 158], [68, 167]].map(([x, y], j) =>
        `<ellipse cx="${x - 6}" cy="${y}" rx="11" ry="5" fill="#46c97c" stroke="${K}" stroke-width="2" transform="rotate(${20 + j * 14} ${x - 6} ${y})"/>`).join(''));
  }
  return o;
}

// O que fica por cima: órbita, coroa ou estrelas, faixa e pedras.
function topo(n, i, nome) {
  let o = '';
  if (n >= 14) {
    o += `<path d="M22 128C26 176 168 156 178 100" fill="none" stroke="#5ef0ff" stroke-width="4" stroke-linecap="round"/>
      <circle cx="178" cy="100" r="10" fill="#ff7a6b" ${tr}/><circle cx="22" cy="128" r="5" fill="#5ef0ff" ${tr}/>`;
  }
  if (n >= 12) o += `<path d="M70 42 66 12 83 26 100 4 117 26 134 12 130 42Z" fill="url(#o${i})" ${tr}/>`;
  else if (n >= 9) o += estrela(72, 30, 10) + estrela(100, 21, 15) + estrela(128, 30, 10);
  else if (n >= 6) o += estrela(100, 26, 15);
  if (n >= 4) {
    o += `<path d="M46 158 26 162 36 174 26 188 62 182ZM154 158 174 162 164 174 174 188 138 182Z" fill="#5a35c9" ${tr}/>
      <path d="M42 160Q100 176 158 160V182Q100 198 42 182Z" fill="#8b5cff" ${tr}/>
      <text x="100" y="184" text-anchor="middle" class="brasao__nome" font-size="${nome.length > 10 ? 13 : 15}">${nome}</text>`;
  }
  if (n >= 15) {
    o += [[100, 28, '#5ef0ff'], [76, 34, '#ff5d8f'], [124, 34, '#4be38a']].map(([x, y, c]) =>
      `<path d="M${x} ${y - 7}l6 7-6 7-6-7Z" fill="${c}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`).join('')
      + [[22, 34], [180, 32], [14, 150], [188, 146]].map(([x, y]) => estrela(x, y, 9, '#fff', 4, 0.3)).join('');
  }
  return o;
}

let usos = 0; // cada desenho na página precisa de gradientes com id próprio

// escolha: { forma, cor, simbolo } já válida (normalizarBrasao).
export function brasao(nivel, nome, escolha) {
  const i = ++usos;
  const d = FORMAS[escolha.forma];
  const metal = `url(#${nivel >= 11 ? 'o' : nivel >= 7 ? 'p' : 'br'}${i})`;
  let o = fundo(nivel, i, metal);
  o += `<path d="${d}" fill="${metal}" stroke="${K}" stroke-width="16" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${metal}" stroke-width="10" stroke-linejoin="round"/>
    <path d="${d}" fill="url(#c${i})" ${tr}/>
    <path d="${d}" fill="#fff" opacity=".12" transform="translate(100 82) scale(.82 .55) translate(-100 -90)"/>`;
  if (nivel >= 2) {
    o += `<path d="${d}" fill="none" stroke="${AM}" stroke-width="3" stroke-dasharray="${nivel >= 9 ? 'none' : '7 6'}" transform="translate(100 104) scale(.82) translate(-100 -104)"/>`;
  }
  o += SIMBOLOS[escolha.simbolo];
  if (nivel >= 3) {
    o += [[70, 68], [130, 68], [70, 134], [130, 134]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="4.5" fill="${metal}" stroke="${K}" stroke-width="2"/>`).join('');
  }
  return `<svg class="brasao" viewBox="0 0 200 200" role="img" aria-label="Brasão do nível ${nivel}: ${nome}"><defs>
    ${gradiente(`br${i}`, ['#f0b27a', '#9a5528', '#e39a62'])}${gradiente(`p${i}`, ['#fff', '#8f9bbd', '#eef2ff'])}
    ${gradiente(`o${i}`, ['#fff3a6', '#e09a00', '#ffe066'])}${gradiente(`c${i}`, CORES[escolha.cor])}
    <radialGradient id="h${i}"><stop offset=".35" stop-color="#7ff4ff" stop-opacity=".85"/><stop offset="1" stop-color="#8b5cff" stop-opacity="0"/></radialGradient>
    </defs>${o}${topo(nivel, i, nome)}</svg>`;
}
