// Resposta de teste para qualquer tipo de questão, no mesmo formato que a tela do app manda para avaliar.js:
// letra (múltipla escolha, lacuna, predição), "V"/"F", texto da numérica, número da linha (análise do erro)
// ou lista (ordenar, ligar pares, cálculo guiado). `certa` = true devolve a resposta certa; false, uma errada.

export function respostaDeTeste(q, certa) {
  switch (q.tipo) {
    case 'verdadeiro_falso': return q.correta === certa ? 'V' : 'F';
    case 'numerica': return certa ? q.resposta : '99999';
    case 'analise_erro': return certa ? q.correta : (q.correta % q.linhas.length) + 1;
    case 'ordenar': return certa ? [...q.correta] : [...q.correta].reverse();
    case 'ligar_pares': { // errada: cada item da esquerda ganha o par do vizinho
      if (certa) return q.correta.map((p) => [...p]);
      return q.correta.map(([esq], i) => [esq, q.correta[(i + 1) % q.correta.length][1]]);
    }
    case 'calculo_guiado': return certa ? [...q.correta] : q.correta.map(() => '99999');
    default: return certa ? q.correta : 'ABCD'.replace(q.correta, '')[0]; // múltipla escolha, lacuna e predição
  }
}
