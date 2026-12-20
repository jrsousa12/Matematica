// Desafio do bimestre (P6a): regras puras, sem tela nem banco.
// O professor gera um código "D-XXXX-XXXX" (mesmos 40 bits do código do simulado, só muda a letra do começo).
// O aluno tem até 3 tentativas, com questões diferentes; a melhor nota vale (decisão 3 A).
// 80% ou mais libera o par astronauta + tatu-bola até a prova do bimestre (data em calendario.json, campo "provas").

import { criarCodigoSimulado, lerCodigoSimulado, montarSimuladoCodigo } from './codigo-simulado.js';
import { diferencaDias } from '../util/datas.js';

export const TENTATIVAS = 3;
export const APROVACAO = 0.8;

export const criarCodigoDesafio = (dados) => `D-${criarCodigoSimulado(dados).slice(2)}`;

// Lê o que o aluno digitou. Exige o "D": sem ele, o texto é do simulado. Devolve { valido, ... } como o simulado.
export function lerCodigoDesafio(texto) {
  const t = String(texto ?? '').toUpperCase().replace(/[\s-]/g, '');
  if (t.length !== 9 || t[0] !== 'D') return { valido: false };
  const lido = lerCodigoSimulado(`S${t.slice(1)}`);
  return lido.valido ? { ...lido, codigo: `D-${lido.codigo.slice(2)}` } : { valido: false };
}

// Última data (AAAA-MM-DD) em que o desafio vale: o dia da prova do bimestre. null = sem data cadastrada, vale sempre.
export function validoAte(calendario, bimestre) {
  const prova = (calendario?.provas ?? []).find((p) => p?.bimestre === bimestre && /^\d{4}-\d{2}-\d{2}$/.test(String(p.data)));
  return prova ? prova.data : null;
}
export const dentroDoPrazo = (calendario, bimestre, dia) => {
  const fim = validoAte(calendario, bimestre);
  return fim === null || diferencaDias(dia, fim) >= 0;
};

// Prova da tentativa n (1 a 3). Mesmo código e mesmo conteúdo dão a mesma prova em qualquer celular.
// Tenta não repetir questões das tentativas anteriores; se o conteúdo não der, repete o mínimo (decisão 2 A).
// Devolve a prova do simulado mais { tentativa, repetidas } ou null (código inválido, tentativa fora de 1 a 3, sem questão).
export function montarDesafio({ questoes, habilidades }, texto, tentativa) {
  const lido = typeof texto === 'string' ? lerCodigoDesafio(texto) : texto;
  if (!lido?.valido || !Number.isInteger(tentativa) || tentativa < 1 || tentativa > TENTATIVAS) return null;
  const sorteadas = [];
  let prova = null;
  for (let n = 1; n <= tentativa; n++) {
    const evitar = sorteadas.flat();
    const prova1 = (fora) => montarSimuladoCodigo({ questoes: questoes.filter((q) => !fora.includes(q.id)), habilidades }, { ...lido, semente: lido.semente * 4 + n });
    let melhor = prova1(evitar);
    if (melhor && melhor.itens.length < lido.quantidade) {
      // Pouco conteúdo: fica com todas as questões novas que couberem e completa com as outras (o mínimo de repetidas).
      const completa = prova1([]);
      const usadas = new Set(melhor.itens.map((i) => i.questao_id));
      const resto = (completa?.itens ?? []).filter((i) => !usadas.has(i.questao_id)).slice(0, lido.quantidade - melhor.itens.length);
      melhor = { ...melhor, itens: [...melhor.itens, ...resto] };
    } else if (!melhor) {
      melhor = prova1([]);
    }
    if (!melhor) return null;
    prova = melhor;
    sorteadas.push(melhor.itens.map((i) => i.questao_id));
  }
  const antes = sorteadas.slice(0, -1).flat();
  return { ...prova, codigo: lido.codigo, tentativa, repetidas: prova.itens.filter((i) => antes.includes(i.questao_id)).length };
}

export const bateu = (acertos, total) => total > 0 && acertos / total >= APROVACAO;

// Estado do aluno neste desafio (o que a P6b guarda): { codigo, bimestre, tentativas: [{ acertos, total, dia }] }.
export const novoDesafio = (lido) => ({ codigo: lido.codigo, bimestre: lido.bimestre, tentativas: [] });
export const tentativasRestantes = (d) => Math.max(0, TENTATIVAS - d.tentativas.length);
export const liberou = (d) => d.tentativas.some((t) => bateu(t.acertos, t.total));
export const melhorNota = (d) => d.tentativas.reduce((m, t) => (t.total ? Math.max(m, t.acertos / t.total) : m), 0);

// Soma a tentativa feita. Sem tentativa sobrando ou com total 0: devolve o mesmo estado, sem mexer.
export function registrarTentativa(d, { acertos, total, dia }) {
  if (tentativasRestantes(d) === 0 || !(total > 0)) return d;
  return { ...d, tentativas: [...d.tentativas, { acertos, total, dia }] };
}

// Pode tentar de novo? Não depois de liberar (já ganhou), nem sem tentativa sobrando, nem fora do prazo.
export const podeTentar = (d, calendario, dia) => !liberou(d) && tentativasRestantes(d) > 0 && dentroDoPrazo(calendario, d.bimestre, dia);

// O par aparece? Só quem liberou, e só até o fim do bimestre. Depois a medalha fica (liberou continua verdadeiro).
export const parAtivo = (d, calendario, dia) => Boolean(d) && liberou(d) && dentroDoPrazo(calendario, d.bimestre, dia);
