// Correção das questões das atividades. Função pura (sem tela), testada em tests/motor.test.js.
// Tipos: 'multipla' (a alternativa certa é sempre a primeira do vetor; a tela embaralha),
// 'vf' (verdadeiro ou falso), 'numero' (resposta digitada) e 'associar' (ligar colunas).

import { lerNumero } from './util.js';

export function corrigir(questao, resposta) {
  switch (questao.tipo) {
    case 'multipla':
      return resposta === questao.alternativas[0];
    case 'vf':
      return resposta === questao.resposta;
    case 'numero': {
      const n = lerNumero(resposta);
      if (n === null) return false;
      return Math.abs(n - questao.resposta) <= (questao.tolerancia ?? 0) + 1e-9;
    }
    case 'associar':
      return Array.isArray(resposta)
        && questao.pares.every(([, direita], i) => resposta[i] === direita);
    default:
      return false;
  }
}

// Texto da resposta certa, para mostrar ao aluno depois que ele responde.
export function respostaCerta(questao) {
  switch (questao.tipo) {
    case 'multipla': return questao.alternativas[0];
    case 'vf': return questao.resposta ? 'Verdadeiro' : 'Falso';
    case 'numero': return [questao.prefixo, String(questao.resposta).replace('.', ','), questao.unidade].filter(Boolean).join(' ');
    case 'associar': return questao.pares.map(([e, d]) => `${e} → ${d}`).join('; ');
    default: return '';
  }
}

export const NOME_TIPO = {
  multipla: 'Múltipla escolha',
  vf: 'Verdadeiro ou falso',
  numero: 'Resposta numérica',
  associar: 'Associar colunas'
};
