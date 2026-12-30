// Contas do dia (A2): ponto de partida, as 10 contas de cada dia e a subida de degrau. Funções puras; quem grava é a tela (A3).
// Treino: { degrau, comecou, bons: [{ dia, acertos }, só com 8 ou mais, no degrau atual], voltam: [códigos], ultimoDia, completo,
//   dias: { '2027-03-01': degrau treinado }, erros: { '2027-03-01': { 'soma:sem_vai_um': 2 } } (só os 28 últimos dias) }
import { sorteioDe, embaralhar } from './embaralhar.js';
import { somarDias } from '../util/datas.js';
import { ULTIMO_DEGRAU, contaDe, novaConta, tiposDoDegrau } from './contas.js';

export const CONTAS_POR_DIA = 10;
export const MINIMO_BOM = 8;            // 8 de 10...
export const DIAS_BONS = 2;             // ...em 2 dias diferentes, seguidos ou não
export const MAXIMO_SONDAGEM = 12;
export const GUARDADAS = 12;
export const DIAS_DE_ERROS = 28;       // 4 semanas, o período que o painel mostra
const DOS_ANTERIORES = 3, VOLTAM_POR_DIA = 3;

export const treinoNovo = () => ({ degrau: 1, comecou: false, bons: [], voltam: [], ultimoDia: '', completo: false, dias: {}, erros: {} });

// ---- Ponto de partida: uma conta por degrau; errou (ou pulou), ganha outra do mesmo; duas erradas, começa ali.

// respostas: [{ id, certa }] na ordem. Devolve { degrau, acabou }
export function situacaoDaSondagem(respostas) {
  let degrau = 1, erradas = 0;
  for (const r of respostas) {
    if (r.certa) { if (degrau === ULTIMO_DEGRAU) return { degrau, acabou: true }; degrau += 1; erradas = 0; }
    else { erradas += 1; if (erradas === 2) return { degrau, acabou: true }; }
  }
  return { degrau, acabou: respostas.length >= MAXIMO_SONDAGEM };
}

// Próxima conta da sondagem, ou null quando já se sabe o ponto de partida
export function contaDaSondagem(respostas, semente) {
  const { degrau, acabou } = situacaoDaSondagem(respostas);
  if (acabou) return null;
  const prox = sorteioDe(`${semente}|sondagem|${respostas.length}`), tipos = tiposDoDegrau(degrau);
  return novaConta(tipos[Math.floor(prox() * tipos.length)], prox, respostas.map((r) => r.id));
}

export const comecarTreino = (treino, respostas) => ({ ...treino, comecou: true, degrau: situacaoDaSondagem(respostas).degrau });

// ---- As contas do dia

// As erradas que voltam na próxima vez (as mais antigas primeiro)
export const voltamAmanha = (treino) => treino.voltam.filter((id) => contaDe(id)).slice(0, VOLTAM_POR_DIA);

// 7 do degrau atual e 3 dos anteriores; as erradas ocupam o lugar do seu próprio grupo. No primeiro degrau, e com o
// caminho completo, as 10 vêm do que há (o degrau 1, ou os 10 misturados). Mesma semente e mesmo dia, mesmas contas.
export function contasDoDia(treino, dia, semente) {
  const prox = sorteioDe(`${semente}|${dia}|${treino.degrau}`), contas = voltamAmanha(treino).map(contaDe), usados = () => contas.map((c) => c.id);
  const atual = treino.completo ? 0 : treino.degrau, anteriores = Array.from({ length: treino.completo ? ULTIMO_DEGRAU : treino.degrau - 1 }, (_, i) => i + 1);
  const por = (tipos, total, doGrupo) => {
    const fila = embaralhar(tipos, String(prox()));
    for (let i = 0; contas.filter(doGrupo).length < total; i += 1) contas.push(novaConta(fila[i % fila.length], prox, usados()));
  };
  const nAnteriores = treino.completo ? CONTAS_POR_DIA : anteriores.length ? DOS_ANTERIORES : 0;
  if (nAnteriores) por(anteriores.flatMap(tiposDoDegrau), nAnteriores, (c) => c.degrau !== atual);
  if (atual) por(tiposDoDegrau(atual), CONTAS_POR_DIA - nAnteriores, (c) => c.degrau === atual);
  // Abre com uma conta de um degrau que já passou, para começar acertando
  const lista = embaralhar(contas, String(prox())), facil = lista.reduce((m, c) => (c.degrau < m.degrau ? c : m));
  return [facil, ...lista.filter((c) => c !== facil)];
}

// ---- Fim do dia

const contar = (mapa, chave, n = 1) => ({ ...mapa, [chave]: (mapa[chave] ?? 0) + n });

// Com 2 dias bons, passa para o próximo degrau (ou completa o caminho)
export const subirDegrau = (t) => (t.completo || t.bons.length < DIAS_BONS ? t
  : { ...t, bons: [], ...(t.degrau === ULTIMO_DEGRAU ? { completo: true } : { degrau: t.degrau + 1 }) });

// respostas: [{ id, certa, codigo }], codigo = erro reconhecido por corrigirConta(). Não muda o treino recebido.
// dias = os dias bons que contaram, com o de hoje; degrau = o que o aluno treinou (antes de subir).
// valeu = false quando o dia já tinha sido fechado: as contas a mais treinam, mas não dão dia bom nem moedas.
export function fecharDia(treino, dia, respostas) {
  const acertos = respostas.filter((r) => r.certa).length, valeu = treino.ultimoDia !== dia, novo = { ...treino, ultimoDia: dia };
  if (valeu) novo.dias = { ...treino.dias, [dia]: treino.degrau };
  const limite = somarDias(dia, -DIAS_DE_ERROS), errosDeHoje = respostas.filter((r) => !r.certa && r.codigo)
    .reduce((m, r) => contar(m, `${r.id.split(':')[0]}:${r.codigo}`), treino.erros?.[dia] ?? {});
  novo.erros = Object.fromEntries(Object.entries({ ...treino.erros, ...(Object.keys(errosDeHoje).length ? { [dia]: errosDeHoje } : {}) }).filter(([d]) => d > limite));
  const feitas = new Set(respostas.map((r) => r.id)), erradas = respostas.filter((r) => !r.certa).map((r) => r.id);
  novo.voltam = [...treino.voltam.filter((id) => !feitas.has(id)), ...new Set(erradas)].slice(-GUARDADAS);
  const bom = valeu && !treino.completo && acertos >= MINIMO_BOM;
  if (bom) novo.bons = [...treino.bons, { dia, acertos }];
  const dias = novo.bons;
  const subiu = novo.bons.length >= DIAS_BONS;
  return { treino: subirDegrau(novo), acertos, total: respostas.length, valeu, bom, subiu, dias, degrau: treino.degrau, faltamDias: treino.completo || (subiu && treino.degrau === ULTIMO_DEGRAU) ? 0 : subiu ? DIAS_BONS : DIAS_BONS - dias.length };
}
