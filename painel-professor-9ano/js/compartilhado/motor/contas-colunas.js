// Contas do dia: somar e subtrair coluna por coluna, como no caderno, e os erros que nascem aí ("vai um", empréstimo).
// Serve para inteiros e para decimais (os dois números já chegam com a mesma quantidade de casas).
import { algarismos, erro, juntar } from './contas-numeros.js';

const ORDENS = ['1 dezena', '1 centena', '1 milhar'];
const VIZINHA = '1 da casa da esquerda';

// A linha pequena do "vai um", em cima da conta: vais[i] fica sobre a coluna i, pulando a vírgula
export function linhaDoVai(linha, vais) {
  let i = -1;
  return linha.split('').reverse().map((c) => { if (c === ',') return ' '; i += 1; return vais[i] ? String(vais[i]) : ' '; }).reverse().join('');
}

export function somar(a, b) {
  const A = algarismos(a), B = algarismos(b), n = Math.max(A.length, B.length), vais = [], passos = [], secas = [];
  let vai = 0;
  for (let i = 0; i < n; i += 1) {
    const partes = [vai || null, A[i], B[i]].filter((x) => x != null), total = partes.reduce((x, y) => x + y, 0);
    secas.push((A[i] ?? 0) + (B[i] ?? 0));
    vais.push(vai);
    vai = i < n - 1 && total > 9 ? 1 : 0;
    const conta = partes.length > 1 ? `${partes.join(' + ')} = ${total}.` : `Desce o ${total}.`;
    passos.push(vai ? `${conta} Escreve ${total % 10} e vai 1.` : conta);
  }
  const semVai = juntar(secas.map((s, i) => (i < n - 1 ? s % 10 : s)));
  return { certa: a + b, vais, passos, semVai, vaiEscrito: juntar(secas) };
}

export function subtrair(a, b, comVirgula = false) {
  const A = algarismos(a), B = algarismos(b), passos = [];
  let deve = 0;
  A.forEach((t, i) => {
    const b1 = B[i], de = comVirgula ? VIZINHA : ORDENS[i];
    let topo = t - deve, antes = deve ? `O ${t} virou ${topo}` : '';
    if (topo < 0) { topo = 9; antes = `O 0 não tem para emprestar: pega ${de} e fica 9`; deve = 1; }
    else if (topo < (b1 ?? 0)) {
      passos.push(`${antes ? `${antes}. ` : ''}De ${topo} não dá para tirar ${b1}. Pega ${de}: ${topo + 10} − ${b1} = ${topo + 10 - b1}.`);
      deve = 1;
      return;
    } else deve = 0;
    if (b1 != null) passos.push(`${antes ? `${antes}: ` : ''}${topo} − ${b1} = ${topo - b1}.`);
    else if (topo || i < A.length - 1) passos.push(antes ? `${antes}: desce o ${topo}.` : `Desce o ${topo}.`);
  });
  const col = (f) => juntar(A.map((t, i) => f(t, B[i] ?? 0)));
  return { certa: a - b, passos, trocou: col((t, x) => Math.abs(t - x)), naoDescontou: col((t, x) => (t < x ? t + 10 - x : t - x)) };
}

// "Dá 85." no fim do último passo
export const comFinal = (passos, certa) => [...passos.slice(0, -1), `${passos.at(-1)} Dá ${certa}.`];

export const errosDeSomar = (r, escrever = (v) => v) => [
  erro('sem_vai_um', escrever(r.semVai), 'Faltou o “vai um”'),
  erro('vai_um_escrito', escrever(r.vaiEscrito), 'O “vai um” ficou escrito na resposta'),
];
export const errosDeSubtrair = (r, escrever = (v) => v) => [
  erro('trocou_algarismos', escrever(r.trocou), 'Tirou o de cima do de baixo'),
  erro('nao_descontou', escrever(r.naoDescontou), 'Faltou descontar o que foi emprestado'),
];
