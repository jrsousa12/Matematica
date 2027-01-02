// Visual do app escolhido pelo aluno (Etapa 2 do V6, parte D). Vem em preferencias.visual da exportação
// (app 1.43.0 em diante); arquivos mais antigos não trazem e ficam como "não informado". Funções puras.
// O Caderno de campo foi excluído em 25/12/2026: arquivo antigo que o traga também fica como "não informado".

export const NOMES_VISUAIS = { ceu: 'Constelação', arquipelago: 'Arquipélago' };

// item de lerBase(): o teacher-repo guarda as preferências dentro de liberacao_aluno.
export function visualDoAluno(item) {
  const id = item?.liberacao?.preferencias?.visual;
  return NOMES_VISUAIS[id] ? id : null;
}

export const nomeDoVisual = (id) => NOMES_VISUAIS[id] ?? 'Não informado';
