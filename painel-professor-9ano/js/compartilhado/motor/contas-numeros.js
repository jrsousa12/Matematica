// Contas do dia (A2, 30/12/2026): ajudantes dos modelos de conta. Funções puras.
// Nos textos, "a/b" é sempre uma fração (a tela empilha) e o menos é o "−" de verdade.
import { lerNumero } from './resposta-numerica.js';
import { mdc } from './lab-numeros.js';

export const inteiro = (n) => String(n).replace('-', '−');
export const entreParenteses = (n) => (n < 0 ? `(${inteiro(n)})` : String(n));
export const mmc = (a, b) => (a / mdc(a, b)) * b;

// Decimal guardado como inteiro e casas: { v: 125, c: 2 } = 1,25. Assim nenhuma conta perde centésimo.
export function lerDecimal(texto) {
  const [i, d = ''] = String(texto).split(',');
  return { v: Number(i + d), c: d.length };
}
// Com as casas todas (3,50). Sem zeros sobrando: decimal()
export function comCasas(v, casas) {
  const s = String(v).padStart(casas + 1, '0');
  return casas ? `${s.slice(0, -casas)},${s.slice(-casas)}` : s;
}
export const decimal = (v, casas) => { const t = comCasas(v, casas); return casas ? t.replace(/,?0+$/, '') : t; };

export function fracao(n, d) {
  const g = mdc(n, d);
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
}
export const lerFracao = (t) => t.split('/').map(Number);

// Algarismos de trás para a frente: 612 vira [2, 1, 6]
export const algarismos = (n) => String(n).split('').reverse().map(Number);

// Junta o resultado de cada coluna (de trás para a frente) como o aluno escreveria
export const juntar = (colunas) => Number([...colunas].reverse().join(''));

// O mesmo valor escrito de outro jeito tem a mesma chave (0,5 e 1/2)
export const chaveDoValor = (texto) => { const l = lerNumero(texto); return l && `${l.valor.n}/${l.valor.d}`; };

export const erro = (codigo, resposta, titulo) => ({ codigo, resposta: typeof resposta === 'number' ? inteiro(resposta) : resposta, titulo });

// Tira os erros iguais à resposta certa e os repetidos. "ambigua": dois erros diferentes dão o mesmo número,
// e o app não saberia dizer qual foi; o sorteio foge dessas contas.
export function limparErros(certa, erros) {
  const visto = new Map([[chaveDoValor(certa), null]]);
  let ambigua = false;
  const lista = erros.filter((e) => {
    const c = chaveDoValor(e.resposta);
    if (!visto.has(c)) { visto.set(c, e.codigo); return true; }
    if (visto.get(c) && visto.get(c) !== e.codigo) ambigua = true;
    return false;
  });
  return { erros: lista, ambigua };
}

// Sorteia até servir (no máximo 80 vezes; depois disso fica com a última)
export function ate(gerar, serve) {
  let x = gerar();
  for (let i = 0; i < 80 && !serve(x); i += 1) x = gerar();
  return x;
}
