// Corrige a resposta de uma questão. Formatos: múltipla escolha, verdadeiro ou falso, numérica e, na Etapa 6,
// lacuna e predição (como a múltipla escolha: letra A a D, ou A a E nas questões de olimpíada), análise do erro (número da linha), ordenar, ligar pares
// e cálculo guiado. Função pura.
//   bruto: letra, "V"/"F", texto digitado, número da linha, ou lista (ordenar, ligar pares, cálculo guiado).
//   Devolve { lida, correta, resposta, motivo }: lida = false quando um texto digitado não é número (a tela pede de novo,
//   sem contar erro); resposta = texto curto que vai para o registro (listas viram "a | b | c").

import { conferirNumerica } from './resposta-numerica.js';

// Letras das alternativas: 4 em toda questão, 5 só nas de olimpíada (campo "prova"; B1, 30/12/2026).
export const LETRAS = ['A', 'B', 'C', 'D', 'E'];

const LISTA = (v) => (Array.isArray(v) ? v : []);
const juntar = (v) => LISTA(v).map((x) => (Array.isArray(x) ? x.join(' = ') : String(x ?? ''))).join(' | ');

function ordenar(q, bruto) {
  const certa = LISTA(q.correta);
  const dado = LISTA(bruto);
  return { lida: true, correta: dado.length === certa.length && certa.every((x, i) => String(x) === String(dado[i])),
    resposta: juntar(dado), motivo: '' };
}

function ligarPares(q, bruto) {
  const dado = LISTA(bruto);
  const certa = LISTA(q.correta);
  const ok = dado.length === certa.length && certa.every(([esq, dir]) => dado.find((p) => p[0] === esq)?.[1] === dir);
  return { lida: true, correta: ok, resposta: juntar(dado), motivo: '' };
}

function calculoGuiado(q, bruto) {
  const certa = LISTA(q.correta);
  const dado = LISTA(bruto);
  const passos = certa.map((resposta, i) => conferirNumerica(dado[i], { resposta, forma: q.formas?.[i], erros_previstos: q.erros_previstos?.[i] }));
  if (passos.some((p) => !p.lida)) return { lida: false, correta: false, resposta: juntar(dado), motivo: '' };
  const errado = passos.findIndex((p) => !p.certa);
  const motivo = errado < 0 ? '' : `O passo ${errado + 1} não confere.${passos[errado].motivo ? ` ${passos[errado].motivo}` : ''}`;
  return { lida: true, correta: errado < 0, resposta: juntar(dado), motivo };
}

export function avaliarResposta(questao, bruto) {
  const t = questao.tipo;
  if (t === 'numerica') {
    const r = conferirNumerica(bruto, questao);
    return { lida: r.lida, correta: r.certa, resposta: String(bruto ?? '').trim(), motivo: r.motivo };
  }
  if (t === 'verdadeiro_falso') return { lida: true, correta: (bruto === 'V') === questao.correta, resposta: bruto, motivo: '' };
  if (t === 'ordenar') return ordenar(questao, bruto);
  if (t === 'ligar_pares') return ligarPares(questao, bruto);
  if (t === 'calculo_guiado') return calculoGuiado(questao, bruto);
  // múltipla escolha, lacuna, predição e análise do erro: uma escolha entre opções
  return { lida: true, correta: String(bruto) === String(questao.correta), resposta: String(bruto),
    motivo: questao.explicacao_alternativas?.[bruto] ?? '' };
}

// O que o aluno marcou, em texto para mostrar na correção.
export function respostaDada(questao, bruto) {
  const t = questao.tipo;
  if (t === 'verdadeiro_falso') return bruto === 'V' ? 'Verdadeiro' : 'Falso';
  if (t === 'analise_erro') return `linha ${bruto}`;
  if (t === 'ordenar') return LISTA(bruto).join(' → ');
  if (t === 'ligar_pares') return LISTA(bruto).map((p) => p.join(' ↔ ')).join('; ');
  if (t === 'calculo_guiado') return LISTA(bruto).map((x, i) => `${i + 1}) ${x}`).join('; ');
  return String(bruto ?? '');
}

// Texto da resposta certa para mostrar depois de corrigir.
export function respostaCerta(questao) {
  const t = questao.tipo;
  if (t === 'numerica') return questao.resposta;
  if (t === 'verdadeiro_falso') return questao.correta ? 'Verdadeiro' : 'Falso';
  if (t === 'analise_erro') return `linha ${questao.correta}`;
  if (t === 'ordenar') return LISTA(questao.correta).join(' → ');
  if (t === 'ligar_pares') return LISTA(questao.correta).map((p) => p.join(' ↔ ')).join('; ');
  if (t === 'calculo_guiado') return LISTA(questao.correta).map((x, i) => `${i + 1}) ${x}`).join('; ');
  return String(questao.correta);
}
