// Regras do schema 1.0 (app de 10 blocos), níveis 2 e 3 do validador. Funções puras.

import { ehObjeto, ehNumero, ehTexto, estruturaBasica, valoresBasicos } from './regras-comuns.js';

const LISTAS = ['sessoes', 'respostas', 'dominio_bloco', 'badges'];

export const estrutura1 = (s) => estruturaBasica(s, LISTAS);

export function valores1(s) {
  const erros = valoresBasicos(s);
  s.sessoes.forEach((x, i) => {
    if (!ehObjeto(x) || !ehTexto(x.id) || !ehTexto(x.data) || !ehNumero(x.acertos) || !ehNumero(x.total)) {
      erros.push(`Sessão ${i + 1} com campos inválidos (id, data, acertos e total).`);
    }
  });
  s.respostas.forEach((x, i) => {
    if (!ehObjeto(x) || !ehTexto(x.id) || !ehNumero(x.bloco_id) || typeof x.correta !== 'boolean' || !ehTexto(x.respondida_em)) {
      erros.push(`Resposta ${i + 1} com campos inválidos (id, bloco_id, correta e respondida_em).`);
    }
  });
  s.dominio_bloco.forEach((x, i) => {
    if (!ehObjeto(x) || !ehNumero(x.bloco_id) || !ehNumero(x.acertos) || !ehNumero(x.total) || x.acertos > x.total) {
      erros.push(`Domínio ${i + 1} com campos inválidos (bloco_id, acertos e total).`);
    }
  });
  return erros;
}
