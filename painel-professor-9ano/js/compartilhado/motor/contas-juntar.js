// Contas do dia (A4): o treino que volta de um arquivo ou da nuvem é conferido antes de entrar, e o de dois celulares
// se junta. Funções puras. Receber duas vezes a mesma coisa não muda nada (os dias e os erros não se somam).
import { DEGRAUS, ULTIMO_DEGRAU, contaDe } from './contas.js';
import { DIAS_BONS, GUARDADAS, subirDegrau, treinoNovo } from './contas-treino.js';

const DIA = /^\d{4}-\d{2}-\d{2}$/, CHAVE = /^[a-z]+:[a-z_]+$/;
const objeto = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const degrauOk = (n) => Number.isInteger(n) && n >= 1 && n <= DEGRAUS.length;
// Conta que o motor sabe montar; código mexido é ignorado
const contaOk = (id) => { try { return /^[a-z]+(:[a-z0-9_,/+-]+)+$/.test(id) && /^[\d−,/]+$/.test(contaDe(id)?.certa); } catch { return false; } };
const contagemOk = (n) => Number.isInteger(n) && n > 0 && n <= 1000;
// Em ordem, para os dois celulares gravarem o mesmo texto
const filtrar = (mapa, ok) => Object.fromEntries(Object.entries(objeto(mapa)).filter(ok).sort(([a], [b]) => a.localeCompare(b)));

// null quando não há treino (arquivo antigo, ou o aluno ainda não começou)
export function normalizarTreino(x) {
  if (objeto(x).comecou !== true) return null;
  return { ...treinoNovo(), comecou: true, completo: x.completo === true, degrau: degrauOk(x.degrau) ? x.degrau : 1,
    ultimoDia: DIA.test(x.ultimoDia) ? x.ultimoDia : '',
    bons: [x.bons ?? []].flat().filter((b) => DIA.test(b?.dia) && contagemOk(b.acertos)).map(({ dia, acertos }) => ({ dia, acertos })).slice(0, DIAS_BONS - 1),
    voltam: [x.voltam ?? []].flat().filter(contaOk).slice(-GUARDADAS),
    dias: filtrar(x.dias, ([d, n]) => DIA.test(d) && degrauOk(n)),
    erros: Object.fromEntries(Object.entries(filtrar(x.erros, ([d]) => DIA.test(d))).map(([d, e]) => [d, filtrar(e, ([c, n]) => CHAVE.test(c) && contagemOk(n))])) };
}

const maiores = (a = {}, b = {}) => filtrar(Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, Math.max(a[k] ?? 0, b[k] ?? 0)])), () => true);

// Vale o que chegou mais longe; no mesmo degrau, os dias bons dos dois contam (e podem fazer subir).
export function juntarTreinos(daqui, deLa) {
  const a = normalizarTreino(daqui), b = normalizarTreino(deLa);
  if (!a || !b) return a ?? b;
  const altura = (t) => (t.completo ? ULTIMO_DEGRAU + 1 : t.degrau), frente = altura(b) > altura(a) ? b : a;
  const bons = new Map((altura(a) === altura(b) ? [...a.bons, ...b.bons] : frente.bons).map((x) => [x.dia, x]));
  const dias = [...new Set([...Object.keys(a.erros), ...Object.keys(b.erros)])].sort();
  return subirDegrau({ ...frente, bons: [...bons.values()].sort((x, y) => x.dia.localeCompare(y.dia)),
    voltam: (b.ultimoDia > a.ultimoDia ? b : a).voltam, ultimoDia: a.ultimoDia > b.ultimoDia ? a.ultimoDia : b.ultimoDia,
    dias: maiores(a.dias, b.dias), erros: Object.fromEntries(dias.map((d) => [d, maiores(a.erros[d], b.erros[d])])) });
}
