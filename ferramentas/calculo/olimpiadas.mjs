// Contas independentes das questões de olimpíada: cada uma refaz o problema por outro caminho (quase sempre testando todos os
// casos) e devolve o valor que a alternativa certa precisa ter. Texto = a alternativa inteira. As de conceito ficam em CONCEITO.
import { CONCEITO_LOTES, CONTAS_LOTES } from './olimpiadas-lotes.mjs';
import { CONCEITO_345, CONTAS_345 } from './olimpiadas-lotes-345.mjs';

const ate = (n, de = 1) => Array.from({ length: n - de + 1 }, (_, i) => i + de);
const combinar = (...listas) => listas.reduce((l, x) => l.flatMap((a) => x.map((b) => [...a, b])), [[]]);
const filas = (l) => (l.length ? l.flatMap((x, i) => filas([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])) : [[]]);
const soma = (l) => l.reduce((a, b) => a + b, 0);
const mdc = (a, b) => (b ? mdc(b, a % b) : a);
const conta = (l, f) => l.filter(f).length;
const caminhos = (x, y) => (x && y ? caminhos(x - 1, y) + caminhos(x, y - 1) : 1);
// Área por coordenadas (fórmula dos vértices)
const area = (p) => Math.abs(soma(p.map(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return x * b - a * y; }))) / 2;
const contorno = (p) => soma(p.map(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return Math.hypot(a - x, b - y); }));
const meios = (p) => p.map(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return [(x + a) / 2, (y + b) / 2]; });
const angulo = (v, a, b) => { const t = (p) => Math.atan2(p[1] - v[1], p[0] - v[0]); return Math.abs((t(a) - t(b)) * 180 / Math.PI) % 360; };
const unico = (l) => { if (l.length !== 1) throw new Error(`${l.length} respostas possíveis`); return l[0]; };
// Culpado ou lugar em que só uma das frases é verdadeira
const soUmaVerdade = (casos, frases) => unico(casos.filter((x) => conta(frases, (f) => f(x)) === 1));

const CONTAS = {
  obmep_q01: () => combinar(ate(3), ate(4), ate(2)).length,
  obmep_q02: () => conta(combinar(ate(5), ate(5), ate(5)), (n) => new Set(n).size === 3 && n[2] % 2 === 0),
  obmep_q03: () => conta(combinar(ate(8), ate(8)), ([a, b]) => a < b),
  obmep_q04: () => caminhos(2, 1) * caminhos(2, 2),
  obmep_q05: () => combinar(ate(3), ate(3), ate(9, 0)).length,
  obmep_q06: () => conta(filas(['ana', 'bia', 'c', 'd', 'e']), (f) => Math.abs(f.indexOf('ana') - f.indexOf('bia')) === 1),
  obmep_q07: () => conta(combinar(ate(4), ate(4), ate(4)), ([a, b, c]) => a !== b && b !== c),
  obmep_q08: () => conta(combinar(ate(3, 0), ate(3, 0), ate(2, 0), ate(2, 0)), ([a, b, c, d]) => a < b && c < d),
  obmep_q09: () => soma(ate(10)),
  obmep_q10: () => unico(filas(['Ana', 'Beto', 'Caio', 'Duda', 'Edu']).filter((f) => { const i = (n) => f.indexOf(n); return i('Edu') === 0 && i('Ana') < i('Beto') && i('Beto') < i('Caio') && i('Caio') < i('Duda'); }))[2],
  obmep_q11: () => ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'][(3 + 100) % 7],
  obmep_q12: () => `Na caixa ${soUmaVerdade([1, 2, 3], [(x) => x === 1, (x) => x !== 2, (x) => x !== 1])}`,
  obmep_q13: () => ate(5).reduce((n) => 2 * n + 1, 2),
  obmep_q14: () => 2 * 20 + 21, // deitados (em cima e embaixo) e em pé
  obmep_q15: () => Number(String(3n ** 2027n).at(-1)),
  obmep_q16: () => soUmaVerdade(['Ana', 'Bia', 'Caio', 'Davi', 'Eva'], [(x) => x === 'Bia', (x) => x === 'Davi', (x) => x !== 'Caio', (x) => x !== 'Davi', (x) => x === 'Ana']),
  obmep_q17: (q) => unico(q.alternativas.map(Number).filter((n) => n % 3 === 0 && n % 4 === 0)),
  obmep_q18: () => unico([...new Set(ate(500).filter((n) => n % 12 === 7).map((n) => n % 4))]),
  obmep_q19: () => { const m = 360 + ate(1000).find((n) => n % 18 === 0 && n % 24 === 0); return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; },
  obmep_q20: () => conta(ate(360), (d) => 360 % d === 0),
  obmep_q21: () => unico(ate(72).filter((n) => n + n + 1 + n + 2 === 72)) + 2,
  obmep_q22: () => unico(ate(9, 0).filter((a) => (4702 + 10 * a) % 9 === 0)),
  obmep_q23: () => mdc(84, 60),
  obmep_q24: () => String(2n ** 10n * 5n ** 8n).length,
  obmep_q25: (q) => contorno(q.figura.dados.figuras[0].pontos),
  obmep_q26: () => 2 * (48 / 4 + 48 / 4 / 3),
  obmep_q27: () => area(meios(meios([[0, 0], [8, 0], [8, 8], [0, 8]]))),
  obmep_q28: () => { const v = ate(4, 0).map((i) => [Math.cos(i * 2 * Math.PI / 5), Math.sin(i * 2 * Math.PI / 5)]); return angulo(v[0], v[1], v[2]); },
  obmep_q29: () => { const l = unico(ate(48).filter((x) => 2 * (x + 2 * x) === 48)); return l * 2 * l; },
  obmep_q30: () => unico(ate(179).filter((x) => x + (180 - 40) / 2 + (180 - 40) / 4 === 180)),
  obmep_q31: (q) => area(q.figura.dados.figuras[0].pontos),
  obmep_q32: () => conta(combinar(ate(3), ate(3), ate(3)), (c) => conta(c, (x) => x !== 2) === 2),
  obmep_q33: () => unico(ate(500).filter((t) => t / 4 + 15 === t / 2)),
  obmep_q34: () => 3 * 8 / 4,
  obmep_q35: () => 3.5 * 2 / (2 + 5),
  obmep_q36: () => unico(ate(500).filter((t) => t % 3 === 0 && t - t / 3 - (t - t / 3) / 4 === 60)),
  obmep_q37: () => unico(ate(500).filter((t) => t % 5 === 0 && t - 3 * t / 5 === 12)),
  obmep_q38: () => 1 / (1 / 6 + 1 / 3),
  obmep_q39: () => unico(ate(100).filter((x) => 3 * x + 2 === x + 10)),
  obmep_q40: () => unico(ate(39).map((n) => n / 10).filter((t) => Math.abs((1 - t / 6) - 2 * (1 - t / 4)) < 1e-9)),
  obmep_q41: () => combinar(ate(3), ate(4)).length,
  obmep_q42: () => conta(ate(999, 100), (n) => new Set(String(n)).size === 3 && [...String(n)].every((d) => '02457'.includes(d))),
  obmep_q43: () => ate(50).reduce((h) => (h + 1) % 24, 15),
  obmep_q44: () => ate(18).find((n) => combinar(ate(6, 0), ate(6, 0), ate(6, 0)).filter((c) => soma(c) === n).every((c) => Math.max(...c) >= 2)),
  obmep_q45: () => conta(ate(100), (n) => (n % 4 === 0) !== (n % 6 === 0)),
  obmep_q46: () => ate(500, 11).find((n) => n % 3 === 2 && n % 5 === 2),
  obmep_q47: () => contorno([[0, 0], [10, 0], [10, 5], [0, 5]]),
  obmep_q48: () => (unico(ate(144).filter((l) => l * l === 144)) / 2) ** 2,
  obmep_q49: () => 40 * (1 - 1 / 4 - 1 / 5),
  obmep_q50: () => 90 * (5 / 3) * (4 / 2),
  olitef_q01: () => 3200 - 900 - 1100 - 450 - 350,
  olitef_q03: () => 2400 * (100 - 30 - 25 - 15 - 10) / 100,
  olitef_q04: () => { const meses = (m) => ate(50).find((n) => 180 + n * m >= 1080); return meses(150) - meses(180); },
  olitef_q05: () => 120 - 35 - 28 - 22,
  olitef_q07: (q) => soma(q.figura.dados.series[0].valores.map((g) => 1000 - g)),
  olitef_q08: () => `Caiu ${100 - 100 * (3000 * 110 / 100 - 2500 * 120 / 100) / (3000 - 2500)}%`,
  olitef_q09: () => [['300 mL', 2.1 / 0.3], ['500 mL', 2.9 / 0.5], ['1 litro', 6], ['1,5 litro', 8.4 / 1.5], ['2 litros', 6.2]].sort((a, b) => a[1] - b[1])[0][0],
  olitef_q11: () => 100 * (1 - 3 / 4),
  olitef_q12: () => 100 * (12 * 125 / 1200 - 1),
  olitef_q13: () => (5000 - 3 * 1290 - 2 * 250) / 100,
  olitef_q15: () => 100 * (160 - 112) / 160,
  olitef_q16: () => (3 * 22 + 5 * 10) / (3 * 20 + 5 * 8) * 100 - 100,
  olitef_q17: () => 80 * 0.85,
  olitef_q18: () => 500 * 1.2 * 0.8,
  olitef_q19: () => 800 * 0.02 * 5,
  olitef_q20: () => 1000 * 1.1 ** 3,
  olitef_q21: () => 90 * 1.1 / 3,
  olitef_q22: () => (400 - 150) * 1.12,
  olitef_q23: () => 2500 + 2500 * 0.08 * 0.85,
  olitef_q24: () => 1210 / 11 - 100,
  olitef_q26: () => ate(50).find((n) => 45 * n >= 540),
  olitef_q27: (q) => { const v = q.figura.dados.series[0].valores; return 100 * (v.at(-1) / v[0] - 1); },
  olitef_q30: () => 6 * 1500 / 10,
  olitef_q31: () => { const d = 12 * 100 - conta(ate(12), (m) => m >= 6) * 150; return `${d > 0 ? 'Ana' : 'Bruno'}, com R$ ${Math.abs(d)},00 a mais`; },
  olitef_q35: () => unico(ate(100).filter((t) => Math.abs(1000 * (1 + t / 100) ** 2 - 1254.4) < 1e-6)),
  olitef_q39: () => { let total = 0, mes = 0, novos = 1; while (total <= 10000) { mes += 1; novos *= 5; total += novos; } return `No ${mes}º mês`; },
  olitef_q40: () => 10 * 20 - 10 * 17,
  olitef_q41: () => { const s = 2800 - 2950; return `${s < 0 ? 'Faltou' : 'Sobrou'} R$ ${Math.abs(s)},00`; },
  olitef_q42: () => 1800 * (100 - 50 - 30) / 100,
  olitef_q43: () => `O pacote de ${12 / 0.4 < 27 ? '400 g' : '1 kg'}`,
  olitef_q44: () => 6 * 215 - 1200 * 0.95,
  olitef_q45: () => unico(ate(100).filter((t) => Math.abs(200 * (1 + t / 100) - 230) < 1e-9)),
  olitef_q46: () => Math.round((112 / 104 - 1) * 1000) / 10,
  olitef_q48: () => 2000 * 1.05 ** 2
};
// Sem conta: a resposta é um conceito, conferido pelo professor
export const CONCEITO = ['olitef_q02', 'olitef_q06', 'olitef_q10', 'olitef_q14', 'olitef_q25', 'olitef_q28', 'olitef_q29', 'olitef_q32',
  'olitef_q33', 'olitef_q34', 'olitef_q36', 'olitef_q37', 'olitef_q38', 'olitef_q47', 'olitef_q49', 'olitef_q50', ...CONCEITO_LOTES, ...CONCEITO_345];

// "R$ 1.331,00" → 1331; "4,5 horas" → 4.5; sem número → null
export function numeroDe(texto) {
  const m = String(texto).match(/\d[\d.]*(?:,\d+)?/);
  return m ? Number(m[0].replace(/\./g, '').replace(',', '.')) : null;
}

export function conferirConta(q) {
  if (CONCEITO.includes(q.id)) return [];
  const f = CONTAS[q.id] ?? CONTAS_LOTES[q.id] ?? CONTAS_345[q.id];
  if (!f) return ['sem conta em ferramentas/calculo/olimpiadas.mjs (ou em CONCEITO)'];
  let valor;
  try { valor = f(q); } catch (e) { return [`a conta falhou: ${e.message}`]; }
  const igual = (a) => (typeof valor === 'string' ? a === valor : Math.abs(numeroDe(a) - valor) < 1e-6 && numeroDe(a) !== null);
  const letras = [...'ABCDE'].filter((_, i) => igual(q.alternativas[i]));
  return letras.join() === q.correta ? [] : [`a conta dá ${valor}, que está em ${letras.join(' e ') || 'nenhuma alternativa'}; o gabarito é ${q.correta}`];
}
