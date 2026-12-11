// Ferramentas dos modelos de variação: sorteio com semente (mesma semente = mesmos números) e escrita de números no padrão do app.
export function criarRng(semente) {
  let a = (Number(semente) >>> 0) || 1;
  const prox = () => {            // mulberry32
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    prox,
    int: (min, max) => min + Math.floor(prox() * (max - min + 1)),
    pick: (lista) => lista[Math.floor(prox() * lista.length)],
    embaralhar: (lista) => { const l = [...lista]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(prox() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; },
  };
  return r;
}

export const mdc = (a, b) => (b ? mdc(b, a % b) : Math.abs(a));
export const mmc = (a, b) => (a / mdc(a, b)) * b;

export const MENOS = '−';
export const frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
export const sup = (base, exp) => `${base}<sup>${exp}</sup>`;

// Fração simplificada em HTML (e em texto, para o campo "resposta"). d = 1 vira número inteiro; sinal vai na frente.
export function fracao(n, d) {
  if (n === 0) return { n: 0, d: 1, html: '0', txt: '0', conta: '0' };
  const g = mdc(n, d) || 1, s = (n < 0) !== (d < 0) ? -1 : 1;
  const nn = Math.abs(n) / g, dd = Math.abs(d) / g;
  return { n: s * nn, d: dd, html: `${s < 0 ? MENOS : ''}${dd === 1 ? nn : frac(nn, dd)}`, txt: `${s < 0 ? '-' : ''}${nn}${dd === 1 ? '' : `/${dd}`}`, conta: `${s * nn}${dd === 1 ? '' : `/${dd}`}` };
}
// Fração sem simplificar (para o aluno ver a conta errada, ex.: 4/6). Sinal só no numerador.
export const fracaoBruta = (n, d) => ({ html: `${n < 0 ? MENOS : ''}${frac(Math.abs(n), d)}`, txt: `${n}/${d}`, mesmaDe: (f) => f.n * d === n * f.d });

// Decimal a partir de um inteiro escalado: dec(48, 2) = "0,48"; dec(-5, 1) = "-0,5" (com "−" se html = true).
export function dec(inteiro, casas, html = false) {
  const neg = inteiro < 0, s = String(Math.abs(inteiro)).padStart(casas + 1, '0');
  const t = casas ? `${s.slice(0, -casas)},${s.slice(-casas)}` : s;
  return `${neg ? (html ? MENOS : '-') : ''}${t}`;
}
// Valor para o campo "conta" (ponto vira vírgula, como o avaliador do conferir-calculo lê).
export const reais = (centavos) => `R$ ${dec(centavos, 2)}`;
export const milhar = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
