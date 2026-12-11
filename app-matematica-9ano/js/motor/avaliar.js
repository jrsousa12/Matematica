// Corrige a resposta de uma questão nos três formatos (Fase 3, parte 3e). Função pura.
// bruto: a letra ("A" a "D"), "V" ou "F", ou o texto digitado (numérica). Devolve
// { lida, correta, resposta, motivo }: lida = false quando o texto digitado não é um número
// (a tela pede para digitar de novo, sem contar erro); resposta = o que vai para o registro.

import { conferirNumerica } from './resposta-numerica.js';

export function avaliarResposta(questao, bruto) {
  if (questao.tipo === 'numerica') {
    const r = conferirNumerica(bruto, questao);
    return { lida: r.lida, correta: r.certa, resposta: String(bruto ?? '').trim(), motivo: r.motivo };
  }
  if (questao.tipo === 'verdadeiro_falso') {
    return { lida: true, correta: (bruto === 'V') === questao.correta, resposta: bruto, motivo: '' };
  }
  return { lida: true, correta: bruto === questao.correta, resposta: bruto, motivo: questao.explicacao_alternativas?.[bruto] ?? '' };
}

// Texto da resposta certa para mostrar depois de corrigir.
export function respostaCerta(questao) {
  if (questao.tipo === 'numerica') return questao.resposta;
  if (questao.tipo === 'verdadeiro_falso') return questao.correta ? 'Verdadeiro' : 'Falso';
  return questao.correta;
}
