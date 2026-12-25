// Roteiro da animação do troféu novo: em cada instante, onde ele está, de que tamanho e virado para onde.
// Puro (sem tela): surge pequeno e gira crescendo, para com brilho balançando de leve e voa para o cartão.

export const TEMPOS = { cresce: 1700, brilha: 1900, voa: 850 };
export const DURACAO = TEMPOS.cresce + TEMPOS.brilha + TEMPOS.voa;
export const FRENTE = -0.14; // ângulo de frente, o mesmo das imagens de icons/trofeus/
export const INCLINACAO = 0.16;

const VOLTA = Math.PI * 2;
const freia = (x) => 1 - (1 - x) ** 3;
const vaiEVem = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);

// t em milissegundos. voo: 0 no centro da tela, 1 no cartão; arco: desvio da curva do voo (0 a 1).
export function quadroDoTrofeu(t) {
  const base = { giro: FRENTE, inclinacao: INCLINACAO, tamanho: 1, opacidade: 1, sobe: 0, voo: 0, arco: 0 };
  if (t < TEMPOS.cresce) {
    const x = Math.max(t, 0) / TEMPOS.cresce, falta = 1 - freia(x);
    return { ...base, fase: 'cresce', giro: FRENTE - VOLTA * 3 * falta, inclinacao: INCLINACAO + 0.35 * falta, opacidade: Math.min(1, x * 8),
      tamanho: x < 0.8 ? 0.08 + 1.04 * freia(x / 0.8) : 1.12 - 0.12 * vaiEVem((x - 0.8) / 0.2) };
  }
  if (t < TEMPOS.cresce + TEMPOS.brilha) {
    const onda = Math.sin((t - TEMPOS.cresce) / TEMPOS.brilha * VOLTA);
    return { ...base, fase: 'brilha', giro: FRENTE + 0.42 * onda, sobe: 4 * onda };
  }
  if (t < DURACAO) {
    const voo = vaiEVem((t - TEMPOS.cresce - TEMPOS.brilha) / TEMPOS.voa);
    return { ...base, fase: 'voa', giro: FRENTE + VOLTA * voo, voo, arco: Math.sin(voo * Math.PI) };
  }
  return { ...base, fase: 'fim', voo: 1 };
}
