// Abertura e fim dos jogos rápidos (J3, prévia J2 aprovada em 27/12/2026). Regras puras, sem tela e sem banco.
// Uma habilidade só pode ser escolhida sozinha quando tem conteúdo para uma partida inteira; até lá entra nas misturadas.

const habsDe = (it) => it.habilidades ?? (it.habilidade ? [it.habilidade] : []);

// { '9N1.5': 12, ... }: quantas unidades (itens, pares...) cada habilidade tem. Item sem habilidade não conta.
export function contarPorHabilidade(lista, tamanho = () => 1) {
  const total = {};
  (lista || []).forEach((it) => habsDe(it).forEach((h) => { total[h] = (total[h] || 0) + tamanho(it); }));
  return total;
}

// Habilidades liberadas com conteúdo, na ordem do calendário do aluno. `sozinhas` são as que enchem uma partida.
// A escolha só aparece quando há pelo menos duas habilidades e uma delas enche a partida sozinha.
export function opcoesDeHabilidade(contagem, porPartida, liberadas) {
  const com = liberadas.map((l) => (typeof l === 'string' ? l : l.codigo)).filter((h) => contagem[h] > 0);
  const sozinhas = com.filter((h) => contagem[h] >= porPartida).map((codigo) => ({ codigo, quantos: contagem[codigo] }));
  return { total: com.length, sozinhas: com.length > 1 ? sozinhas : [] };
}

// Fala do astronauta na abertura.
export function falaDoRecorde(recorde, porPartida) {
  if (!recorde) return { titulo: 'Primeira partida!', frase: 'Vamos lá?' };
  return { titulo: `Seu recorde é ${recorde}.`, frase: recorde >= porPartida ? 'Consegue repetir?' : 'Vamos passar dele?' };
}
