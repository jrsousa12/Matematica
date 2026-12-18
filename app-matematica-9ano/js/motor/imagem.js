// Imagem de uma questão (Fase 6, passo 6.1e): onde o arquivo SVG fica no app e o texto que a voz lê.
// Funções puras. A tela é js/ui/imagem-ampliar.js. Formato do campo: { arquivo, descricao, fonte }.

// O arquivo publicado pelo publicar-conteudo: imagens/2027/<habilidade>/<arquivo>. Sem imagem, null.
export function urlImagem(q) {
  const im = q?.imagem;
  if (!im || !im.arquivo || !q.habilidade) return null;
  return `imagens/2027/${q.habilidade}/${im.arquivo}`;
}

// O que a voz lê antes do enunciado.
export const falaImagem = (q) => (q?.imagem?.descricao ? `Imagem: ${q.imagem.descricao}` : '');
