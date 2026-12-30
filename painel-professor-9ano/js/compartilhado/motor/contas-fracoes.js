// Contas do dia, degrau 8: frações. Os números chegam como texto ("1/2").
import { ate, erro, fracao, lerFracao, mmc } from './contas-numeros.js';
import { mdc } from './lab-numeros.js';

const sortearFracao = (s) => { const d = s.pick([2, 3, 4, 5, 6, 8, 9, 10]); return ate(() => [s.int(1, d - 1), d], ([n]) => mdc(n, d) === 1).join('/'); };
const doisDe = (s, serve) => ate(() => {
  const [a, b] = [sortearFracao(s), sortearFracao(s)];
  if (s.int(1, 3) > 1) return [a, b];
  const d = s.pick([5, 7, 8, 9]);                       // uma em cada três já vem com os de baixo iguais
  return [`${s.int(1, d - 1)}/${d}`, `${s.int(1, d - 1)}/${d}`];
}, ([a, b]) => a !== b && mmc(lerFracao(a)[1], lerFracao(b)[1]) <= 40 && serve(a, b));
const maior = (a, b) => { const [n, d] = lerFracao(a), [p, q] = lerFracao(b); return n * q > p * d; };
const simplificada = (n, d) => (mdc(n, d) === 1 ? '' : ` Simplificando: ${fracao(n, d)}.`);

function juntarFracoes(a, b, sinal) {
  const [n, d] = lerFracao(a), [p, q] = lerFracao(b), m = mmc(d, q), k = sinal === '+' ? 1 : -1;
  const x = (n * m) / d, y = (p * m) / q, cima = x + k * y, verbo = sinal === '+' ? 'Some' : 'Subtraia';
  const erros = [];
  if (k === 1) erros.push(erro('juntou_os_de_baixo', fracao(n + p, d + q), 'Os de baixo não se somam'));
  else if (d !== q && n !== p && (n - p) * (d - q) > 0) erros.push(erro('juntou_os_de_baixo', fracao(Math.abs(n - p), Math.abs(d - q)), 'Os de baixo não se subtraem'));
  if (d !== q && n + k * p > 0) erros.push(erro('so_trocou_os_de_baixo', fracao(n + k * p, m), 'Os de cima mudam junto com os de baixo'));
  if (x - k * y > 0) erros.push(erro('trocou_operacao', fracao(x - k * y, m), k === 1 ? 'Aqui é para somar' : 'Aqui é para subtrair'));
  return { texto: `${a} ${sinal} ${b}`, certa: fracao(cima, m), erros,
    passos: [d === q ? `Os de baixo já são iguais: ${d}.` : `Deixe os de baixo iguais: ${x}/${m} ${sinal} ${y}/${m}.`, `${verbo} só os de cima: ${cima}/${m}.${simplificada(cima, m)}`] };
}

export const fsoma = { sortear: (s) => doisDe(s, () => true), montar: (a, b) => juntarFracoes(a, b, '+') };
export const fmenos = { sortear: (s) => doisDe(s, maior), montar: (a, b) => juntarFracoes(a, b, '−') };

export const fvezes = {
  sortear: (s) => doisDe(s, () => true),
  montar(a, b) {
    const [n, d] = lerFracao(a), [p, q] = lerFracao(b);
    return { texto: `${a} × ${b}`, certa: fracao(n * p, d * q),
      erros: [erro('multiplicou_cruzado', fracao(n * q, d * p), 'Multiplicar em cruz é na divisão'), ...(d === q ? [erro('repetiu_o_de_baixo', fracao(n * p, d), 'Os de baixo também se multiplicam')] : []),
        erro('trocou_operacao', juntarFracoes(a, b, '+').certa, 'Aqui é vezes, não mais')],
      passos: [`De cima com de cima: ${n} × ${p} = ${n * p}.`, `De baixo com de baixo: ${d} × ${q} = ${d * q}.`, `Fica ${n * p}/${d * q}.${simplificada(n * p, d * q)}`] };
  },
};

export const fdividir = {
  sortear: (s) => doisDe(s, () => true),
  montar(a, b) {
    const [n, d] = lerFracao(a), [p, q] = lerFracao(b);
    return { texto: `${a} ÷ ${b}`, certa: fracao(n * q, d * p),
      erros: [erro('nao_inverteu', fracao(n * p, d * q), 'Na divisão, vire a segunda fração'), erro('inverteu_a_primeira', fracao(d * p, n * q), 'É a segunda fração que vira')],
      passos: [`Repita a primeira e vire a segunda: ${a} × ${q}/${p}.`, `Multiplique: ${n * q}/${d * p}.${simplificada(n * q, d * p)}`] };
  },
};

// Fração de uma quantidade: 3/4 de 20
export const fde = {
  sortear: (s) => { const f = sortearFracao(s); return [f, String(lerFracao(f)[1] * s.int(2, 12))]; },
  montar(f, total) {
    const [n, d] = lerFracao(f), t = Number(total), parte = t / d;
    return { texto: `${f} de ${t}`, certa: n * parte, passos: [`Divida pelo de baixo: ${t} ÷ ${d} = ${parte}.`, `Multiplique pelo de cima: ${parte} × ${n} = ${n * parte}.`],
      erros: [erro('so_dividiu', parte, 'Faltou multiplicar pelo de cima'), erro('so_multiplicou', t * n, 'Faltou dividir pelo de baixo'), erro('trocou_cima_e_baixo', fracao(t * d, n), 'Divida pelo de baixo, multiplique pelo de cima')] };
  },
};
