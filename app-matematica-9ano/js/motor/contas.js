// Contas do dia (A2, 30/12/2026): os 10 degraus, o sorteio e a correção das contas. Funções puras.
// Uma conta se guarda só pelo código ("soma:47:38"): contaDe() remonta texto, resposta, erros que o app reconhece e passos.
import { lerNumero } from './resposta-numerica.js';
import { chaveDoValor, inteiro, limparErros } from './contas-numeros.js';
import { dividir, menos, ordem, soma, tabuada, vezes } from './contas-inteiros.js';
import { ddividir, dmenos, dsoma, dvezes } from './contas-decimais.js';
import { fde, fdividir, fmenos, fsoma, fvezes } from './contas-fracoes.js';
import { sdividir, sinais, svezes } from './contas-sinais.js';

export const DEGRAUS = [
  { nome: 'Somar e subtrair', modelos: { soma, menos } },
  { nome: 'Tabuada', modelos: { tabuada } },
  { nome: 'Multiplicar', modelos: { vezes } },
  { nome: 'Dividir', modelos: { dividir } },
  { nome: 'Ordem das operações', modelos: { ordem } },
  { nome: 'Decimais: + e −', modelos: { dsoma, dmenos } },
  { nome: 'Decimais: × e ÷', modelos: { dvezes, ddividir } },
  { nome: 'Frações', modelos: { fsoma, fmenos, fvezes, fdividir, fde } },
  { nome: 'Sinais: + e −', modelos: { sinais } },
  { nome: 'Sinais: × e ÷', modelos: { svezes, sdividir } },
];
export const ULTIMO_DEGRAU = DEGRAUS.length;
export const tiposDoDegrau = (degrau) => Object.keys(DEGRAUS[degrau - 1].modelos);

const DE_TIPO = Object.fromEntries(DEGRAUS.flatMap((d, i) => Object.entries(d.modelos).map(([tipo, modelo]) => [tipo, { modelo, degrau: i + 1 }])));

const COM_TEXTO = new Set(['dsoma', 'dmenos', 'dvezes', 'ddividir']); // decimais leem "3" como texto, igual a "3,5"

export function contaDe(id) {
  const [tipo, ...partes] = String(id).split(':'), achado = DE_TIPO[tipo];
  if (!achado) return null;                             // código de uma versão que não existe mais: a conta é ignorada
  const conta = achado.modelo.montar(...partes.map((p) => (/^-?\d+$/.test(p) && !COM_TEXTO.has(tipo) ? Number(p) : p)));
  const certa = typeof conta.certa === 'number' ? inteiro(conta.certa) : conta.certa;
  return { id, tipo, degrau: achado.degrau, armada: null, resolvida: null, ...conta, certa, ...limparErros(certa, conta.erros) };
}

const sorte = (prox) => {
  const int = (min, max) => min + Math.floor(prox() * (max - min + 1));
  return { int, pick: (l) => l[int(0, l.length - 1)], algs: (n) => int(10 ** (n - 1) + 1, 10 ** n - 1) };
};

// Sorteia uma conta do tipo, fora da lista "evitar" e sem erro ambíguo (na 80ª tentativa fica com a que vier)
export function novaConta(tipo, prox, evitar = []) {
  const s = sorte(prox);
  let conta = null;
  for (let i = 0; i < 80; i += 1) {
    conta = contaDe([tipo, ...DE_TIPO[tipo].modelo.sortear(s)].join(':'));
    if (!conta.ambigua && !evitar.includes(conta.id)) break;
  }
  return conta;
}

// "1.250" numa conta de inteiros é mil duzentos e cinquenta, e não 1,25
const semMilhar = (texto, certa) => (/^\d+$/.test(certa) && /^\s*\d{1,3}(\.\d{3})+\s*$/.test(texto) ? texto.replaceAll('.', '') : texto);

// { lida, certa, codigo, titulo, dica }: lida = false pede para digitar de novo, sem contar erro.
// codigo e titulo dizem qual erro comum foi; dica avisa quando a fração certa ainda simplifica.
export function corrigirConta(conta, digitado) {
  const texto = semMilhar(String(digitado ?? ''), conta.certa);
  const lido = lerNumero(texto), valor = chaveDoValor(texto);
  if (!lido) return { lida: false, certa: false, codigo: '', titulo: '', dica: '' };
  const certa = valor === chaveDoValor(conta.certa), achado = conta.erros.find((e) => chaveDoValor(e.resposta) === valor);
  const dica = certa && !lido.irredutivel ? `Dá para simplificar: ${conta.certa}.` : '';
  return { lida: true, certa, codigo: achado?.codigo ?? '', titulo: achado?.titulo ?? '', dica };
}
