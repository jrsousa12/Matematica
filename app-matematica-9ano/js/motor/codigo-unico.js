// "Tenho um código": descobre o tipo do código que o professor passou. Função pura.
// S- simulado, D- desafio do bimestre, R- revisão, T- trilha adaptada. Os tamanhos são diferentes, então um código
// certo nunca serve para dois tipos (S e R valem até sem a letra, como antes).
import { lerCodigoSimulado } from './codigo-simulado.js';
import { lerCodigoDesafio } from './desafio.js';
import { lerCodigoRevisao } from './codigo-revisao.js';
import { lerCodigoTrilha } from './trilha-adaptada.js';

const LEITORES = { trilha: lerCodigoTrilha, desafio: lerCodigoDesafio, revisao: lerCodigoRevisao, simulado: lerCodigoSimulado };

// Devolve { tipo, codigo, ligar } (ligar só na trilha) ou null quando o código não confere.
export function lerCodigo(texto) {
  for (const [tipo, ler] of Object.entries(LEITORES)) {
    const lido = ler(texto);
    if (lido.valido) return { tipo, codigo: lido.codigo, ligar: lido.ligar };
  }
  return null;
}
