// Corrige a resposta de uma questão (formatos clássicos + Etapa 6: ligar_pares, ordenar, lacuna, predicao,
// analise_erro, calculo_guiado). Função pura.

import { conferirNumerica } from './resposta-numerica.js';

export function avaliarResposta(questao, bruto) {
  const t = questao.tipo;
  if (t === 'numerica') {
    const r = conferirNumerica(bruto, questao);
    return { lida: r.lida, correta: r.certa, resposta: String(bruto ?? '').trim(), motivo: r.motivo };
  }
  if (t === 'verdadeiro_falso') {
    return { lida: true, correta: (bruto === 'V') === questao.correta, resposta: bruto, motivo: '' };
  }
  if (t === 'ligar_pares' || t === 'ordenar' || t === 'calculo_guiado') {
    const esperado = JSON.stringify(questao.correta);
    const dado = JSON.stringify(bruto);
    return { lida: true, correta: dado === esperado, resposta: dado, motivo: '' };
  }
  if (t === 'lacuna' || t === 'predicao' || t === 'analise_erro') {
    return { lida: true, correta: String(bruto) === String(questao.correta), resposta: String(bruto),
      motivo: questao.explicacao_alternativas?.[bruto] ?? '' };
  }
  return { lida: true, correta: bruto === questao.correta, resposta: bruto, motivo: questao.explicacao_alternativas?.[bruto] ?? '' };
}

// Texto da resposta certa para mostrar depois de corrigir.
export function respostaCerta(questao) {
  const t = questao.tipo;
  if (t === 'numerica') return questao.resposta;
  if (t === 'verdadeiro_falso') return questao.correta ? 'Verdadeiro' : 'Falso';
  if (t === 'ordenar' && Array.isArray(questao.correta)) return questao.correta.join(' → ');
  if (t === 'ligar_pares' && Array.isArray(questao.correta)) return questao.correta.map((p) => p.join(' ↔ ')).join('; ');
  if (t === 'calculo_guiado' && Array.isArray(questao.correta)) return questao.correta.join(' → ');
  return String(questao.correta);
}
