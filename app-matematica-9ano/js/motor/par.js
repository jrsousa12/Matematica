// O par astronauta + tatu-bola (P6e): quem venceu o desafio do bimestre (80% ou mais) ganha o par até o fim daquele bimestre.
// Função pura: recebe os desafios guardados, o calendário e o dia, e diz qual par está ativo e quais já terminaram.

import { liberou, melhorNota, dentroDoPrazo, validoAte } from './desafio.js';

const resumo = (d, calendario) => ({ bimestre: d.bimestre, fim: validoAte(calendario, d.bimestre), nota: Math.round(melhorNota(d) * 100) });

// ativo: o par do bimestre mais novo ainda no prazo (ou null); concluidos: desafios vencidos cujo prazo acabou, do mais antigo ao mais novo.
export function situacaoDoPar(desafios, calendario, dia) {
  const vencidos = (desafios || []).filter((d) => liberou(d)).sort((a, b) => a.bimestre - b.bimestre);
  const noPrazo = vencidos.filter((d) => dentroDoPrazo(calendario, d.bimestre, dia));
  const ativo = noPrazo.length ? resumo(noPrazo[noPrazo.length - 1], calendario) : null;
  const concluidos = vencidos.filter((d) => !dentroDoPrazo(calendario, d.bimestre, dia)).map((d) => resumo(d, calendario));
  return { ativo, concluidos };
}
