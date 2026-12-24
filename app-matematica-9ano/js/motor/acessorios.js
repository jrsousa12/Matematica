// Acessórios do astronauta (24/12/2026): 8 prêmios que saem só do baú grande, sem repetir; o aluno usa um por vez.
// Funções puras. Os ganhos ficam na config "acessorios" (lista de ids); o que está em uso, na aparência (db/aparencia.js).

export const ACESSORIOS = [
  { id: 'bone', nome: 'Boné' },
  { id: 'oculos', nome: 'Óculos' },
  { id: 'fone', nome: 'Fone' },
  { id: 'capa', nome: 'Capa' },
  { id: 'adesivo-planeta', nome: 'Adesivo planeta' },
  { id: 'adesivo-raio', nome: 'Adesivo raio' },
  { id: 'capacete-dourado', nome: 'Capacete dourado' },
  { id: 'mochila-jato', nome: 'Mochila a jato' }
];

export const arquivoAcessorio = (id) => `icons/acessorios/${id}.svg`;
export const acessorio = (id) => ACESSORIOS.find((a) => a.id === id) || null;

// Lista guardada (ou vinda de um arquivo) -> só ids conhecidos, sem repetir.
export const normalizarGanhos = (lista) => [...new Set(Array.isArray(lista) ? lista : [])].filter((id) => acessorio(id));
export const acessoriosQueFaltam = (ganhos) => ACESSORIOS.map((a) => a.id).filter((id) => !normalizarGanhos(ganhos).includes(id));

// Junta a peça ao SVG do astronauta: a camada de trás entra antes da mochila e a da frente no grupo "acessorio", que
// acompanha a inclinação de cada pose. No par, o primeiro grupo é o do astronauta. Sem peça, devolve o desenho como veio.
export function vestirSvg(pose, peca) {
  const m = /<defs>(.*?)<\/defs><g id="tras">(.*)<\/g><g id="frente">(.*)<\/g><\/svg>/s.exec(peca || '');
  if (!m) return pose;
  return pose.replace('</defs>', () => `${m[1]}</defs>`)
    .replace('<g id="mochila"', (g) => `<g>${m[2]}</g>${g}`)
    .replace('<g id="acessorio"/>', () => `<g>${m[3]}</g>`);
}
