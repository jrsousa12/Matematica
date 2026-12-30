// Conteúdo 2027 do painel: cópia de js/data/2027/ feita pelo ferramentas/publicar-conteudo.mjs (nunca editar à mão).
// Carrega uma vez por abertura do painel; o service worker guarda os arquivos para funcionar sem internet.

let promessa = null;

async function lerJson(caminho) {
  const r = await fetch(caminho);
  if (!r.ok) throw new Error(`Não foi possível ler ${caminho} (${r.status}).`);
  return r.json();
}

async function carregar() {
  const indice = await lerJson('js/data/2027/indice.json');
  const bimestres = await Promise.all(indice.bimestres.map((b) => lerJson(`js/data/2027/${b.arquivo}`)));
  return {
    content_version: indice.content_version,
    habilidades: indice.habilidades,
    questoes: bimestres.flatMap((b) => b.questoes)
  };
}

// Atividades abertas (F10.4), com a resposta esperada, que só existe aqui: [{ id, habilidade, titulo, enunciado, esperada, criterios, pronto }]
export const carregarAbertas = () => lerJson('js/data/2027/abertas.json');

// Só para mostrar o texto de uma questão de olimpíada avisada como errada.
export const carregarOlimpiadas = () => lerJson('js/data/2027/olimpiadas.json');

// { content_version, habilidades: [{ codigo, titulo, bimestre, ordem }], questoes: [...] }
export function carregarConteudo() {
  promessa ??= carregar().catch((erro) => { promessa = null; throw erro; });
  return promessa;
}
