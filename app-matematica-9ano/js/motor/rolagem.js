// Caminho de telas do aluno (27/12/2026): quem volta para uma tela por onde passou reencontra o lugar em que estava.
// Regras puras, sem tela. caminho = [{ tela: '#/perfil', lugar }], da mais antiga para a de antes.

const RECOMECA = ['resultado', 'onboarding', 'tour']; // depois delas a tela seguinte mudou: abre no topo

export const telaDe = (endereco) => {
  const i = String(endereco).indexOf('#');
  const hash = i < 0 ? '' : String(endereco).slice(i).replace(/\/$/, '');
  return hash.length > 1 ? hash : '#/home';
};

// Troca de `de` para `para`. pelaBarra: o aluno tocou na barra de baixo, que sempre abre a tela no topo.
// Devolve { caminho, lugar }: lugar = onde ele estava em `para`, ou null (abre no topo).
export function trocar(caminho, { de, lugar, para, pelaBarra = false }) {
  if (RECOMECA.includes(para.split('/')[1])) return { caminho: [], lugar: null };
  const antes = pelaBarra ? [] : caminho;
  const i = antes.findIndex((p) => p.tela === para);
  if (i >= 0) return { caminho: antes.slice(0, i), lugar: antes[i].lugar };
  return { caminho: [...antes, { tela: de, lugar }], lugar: null };
}
