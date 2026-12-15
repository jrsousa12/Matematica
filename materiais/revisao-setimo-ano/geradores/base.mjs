// Peças comuns do gerador de questões: sorteio com semente, formatação e montagem dos 3 formatos a partir de um modelo.
// Um modelo sorteado devolve: { contexto, pergunta, afirmar(texto), valor, fmt(valor), erros: [{ valor, motivo }],
// explicacao, conta, prefixo?, unidade?, porcento? }. valor é número ou fração { n, d }.

// Sorteio com semente (mulberry32): rodar de novo gera as mesmas questões.
export function semente(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const sortear = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const escolher = (r, lista) => lista[Math.floor(r() * lista.length)];
export const embaralhar = (r, lista) => [...lista].map((v) => [r(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

// Números no jeito brasileiro, com até 2 casas.
export const num = (n) => (Math.round(n * 100) / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export const reais = (n) => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const com = (singular, plural) => (n) => `${num(n)} ${n === 1 ? singular : plural}`;
export const pct = (n) => `${num(n)}%`;

// Frações sempre simplificadas.
const mdc = (a, b) => (b ? mdc(b, a % b) : a);
export function fr(n, d) { const m = mdc(n, d); return { n: n / m, d: d / m }; }
export const fmtFr = (f) => (f.d === 1 ? String(f.n) : `${f.n}/${f.d}`);

const chave = (v) => (typeof v === 'object' ? v.n / v.d : v);
const exprDe = (v) => (typeof v === 'object' ? `${v.n} ÷ ${v.d}` : String(v).replace('.', ','));

const duasCasas = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
// Tira erros repetidos, iguais à resposta, negativos ou com mais de 2 casas decimais.
export function limpar(m) {
  const vistos = new Set([m.fmt(m.valor)]);
  m.erros = m.erros.filter((e) => {
    const k = chave(e.valor);
    const t = m.fmt(e.valor);
    if (!(Number.isFinite(k) && k > 0) || (typeof e.valor !== 'object' && !duasCasas(k)) || vistos.has(t) || Math.abs(k - chave(m.valor)) < 1e-9) return false;
    vistos.add(t);
    return true;
  });
  return m;
}

// O modelo serve se tiver 3 erros diferentes entre si e da resposta, todos positivos.
export function valido(m) {
  const valores = [m.valor, ...m.erros.map((e) => e.valor)].map(chave);
  const textos = [m.valor, ...m.erros.map((e) => e.valor)].map(m.fmt);
  return m.erros.length >= 3 && valores.every((v) => Number.isFinite(v) && v > 0)
    && new Set(valores.map((v) => v.toFixed(6))).size === valores.length && new Set(textos).size === textos.length && (typeof m.valor === 'object' || duasCasas(m.valor));
}

export function montar(m, tipo, verdade, qual = 0) {
  const base = { nivel: m.nivel, tipo };
  if (m.porcento) base.porcento = true;
  const enunciado = `${m.contexto} ${m.pergunta}`;
  if (tipo === 'numero') {
    return { ...base, enunciado, resposta: m.valor, ...(m.prefixo && { prefixo: m.prefixo }), ...(m.unidade && { unidade: m.unidade }),
      erros: m.erros.slice(0, 2).map((e) => ({ resposta: e.valor, motivo: e.motivo })), explicacao: m.explicacao, conta: m.conta };
  }
  if (tipo === 'multipla') {
    const erros = m.erros.slice(0, 3);
    return { ...base, enunciado, alternativas: [m.fmt(m.valor), ...erros.map((e) => m.fmt(e.valor))],
      motivos: erros.map((e) => e.motivo), explicacao: m.explicacao, conta: m.conta };
  }
  const e = m.erros[qual % Math.min(3, m.erros.length)];
  const mostrado = verdade ? m.valor : e.valor;
  return { ...base, enunciado: `${m.contexto} ${m.afirmar(m.fmt(mostrado))}`, resposta: verdade,
    explicacao: verdade ? m.explicacao : `O valor certo não é ${m.fmt(e.valor)}. ${e.motivo} ${m.explicacao}`,
    conta: { expr: m.conta, igual: exprDe(mostrado) } };
}
