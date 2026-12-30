// Contas da prévia. frente = deitada; pe = em pé; erros = respostas erradas que o app reconhece.
// pe(linhas, opções): cada linha é um texto; os algarismos caem em colunas.
export function pe(linhas, { sinal = '+', vai = '', res = [], meio = '' } = {}) {
  const n = Math.max(...[...linhas, ...res, meio].map((l) => l.length)) + 1;
  const linha = (t, c = '') => t.padStart(n, ' ').split('').map((x) => `<span class="${c}">${x === ' ' ? '&nbsp;' : x}</span>`).join('');
  const risco = '<span class="risco"></span>';
  const contas = linhas.map((l, i) => (i === linhas.length - 1 ? `<span>${sinal}</span>${linha(l).split('</span>').slice(1).join('</span>')}` : linha(l))).join('');
  return `<span class="pe" style="grid-template-columns:repeat(${n},.68em)">${vai ? linha(vai, 'vai') : ''}${contas}${risco}${meio ? res.slice(0, -1).map((r) => linha(r)).join('') + risco : ''}${res.length ? linha(res.at(-1), 'res') : ''}</span>`;
}
const fr = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
export const CONTAS = {
  soma: { nome: 'Somar', frente: '47 + 38', arm: pe(['47', '38']), certa: '85', erro: '75', titulo: 'Faltou o “vai um”',
    exp: pe(['47', '38'], { vai: '1 ', res: ['85'] }), passos: ['7 + 8 = 15. Escreve 5 e vai 1.', '1 + 4 + 3 = 8. Dá 85.'] },
  subtracao: { nome: 'Subtrair', frente: '63 − 28', arm: pe(['63', '28'], { sinal: '−' }), certa: '35', erro: '45', titulo: 'Os algarismos foram trocados nas unidades',
    exp: pe(['63', '28'], { sinal: '−', res: ['35'] }), passos: ['De 3 não dá para tirar 8. Pega 1 dezena: 13 − 8 = 5.', 'O 6 virou 5: 5 − 2 = 3. Dá 35.'] },
  tabuada: { nome: 'Tabuada', frente: '7 × 8', certa: '56', erro: '54', titulo: 'Quase!',
    passos: ['Comece por uma que você sabe: 7 × 7 = 49.', 'Some mais um 7: 49 + 7 = 56.'] },
  multiplicacao: { nome: 'Multiplicar', frente: '24 × 13', arm: pe(['24', '13'], { sinal: '×' }), certa: '312', erro: '96', titulo: 'O 1 do 13 vale 10',
    exp: pe(['24', '13'], { sinal: '×', res: ['72', '240', '312'], meio: '240' }), passos: ['24 × 3 = 72.', '24 × 10 = 240.', '72 + 240 = 312.'] },
  divisao: { nome: 'Dividir', frente: '612 ÷ 6', certa: '102', erro: '12', titulo: 'Faltou um zero no resultado',
    passos: ['6 centenas ÷ 6 = 1 centena.', '1 dezena não dá para dividir por 6: escreve 0.', '12 ÷ 6 = 2. Dá 102.'] },
  fracao: { nome: 'Fração', frente: `${fr(1, 2)} + ${fr(1, 3)}`, certa: '5/6', erro: '2/5', titulo: 'Os de baixo não se somam',
    passos: [`Deixe os de baixo iguais: ${fr(3, 6)} + ${fr(2, 6)}.`, `Some só os de cima: ${fr(5, 6)}.`] },
  sinais: { nome: 'Sinais', frente: '−7 + 3', certa: '-4', erro: '-10', titulo: 'Os sinais são diferentes',
    passos: ['Você deve 7 e paga 3.', 'Ainda deve 4: −7 + 3 = −4.'] },
};
export const DEGRAUS = ['Somar e subtrair', 'Tabuada', 'Multiplicar', 'Dividir', 'Ordem das operações', 'Decimais: + e −', 'Decimais: × e ÷', 'Frações', 'Sinais: + e −', 'Sinais: × e ÷'];
