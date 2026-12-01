// Converte o Markdown da avaliacao diagnostica (com LaTeX simples) em HTML para impressao.
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function matematica(tex) {
  return esc(tex.replace(/\\text\{R§ ?\}/g, 'R$ ').replace(/\^\\circ/g, '°').replace(/\\text\{\s*\}/g, ' ').replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\circ/g, '°').replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\ge/g, '≥').replace(/\\%/g, '%').replace(/\\ /g, ' ')
    .replace(/-/g, '−'))
    .replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
}

// Linha de texto com **negrito**, *italico* e trechos $...$ de matematica.
export function linha(t) {
  t = t.replace(/\\\$/g, '§'); // \$ dentro da matematica (R\$) nao pode quebrar os trechos $...$
  const partes = t.split(/(\$[^$]+\$)/g).map((p) => (p.startsWith('$') && p.endsWith('$') && p.length > 1 ? matematica(p.slice(1, -1)) : esc(p)));
  return partes.join('').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

// Fatia do texto de uma versao (ou da tabela) em blocos de conteudo.
export function questoesDaVersao(secao) {
  const blocos = [];
  for (const parte of secao.split(/^### /m).slice(1)) {
    const titulo = parte.split('\n')[0].trim();
    const qs = [...parte.matchAll(/\*\*(\d+)\.\*\* (.*?)\n((?:\* \([A-D]\).*\n?)+)/g)].map((m) => ({
      n: Number(m[1]), enunciado: m[2], alternativas: [...m[3].matchAll(/\* \(([A-D])\) (.*)/g)].map((a) => [a[1], a[2]])
    }));
    blocos.push({ titulo, qs });
  }
  return blocos;
}

export function tabelaGabarito(texto) {
  return [...texto.matchAll(/^\| \*\*(\d+)\*\* \| ([^|]*)\| ([^|]*)\| ([^|]*)\| ([^|]*)\|$/gm)]
    .map((m) => ({ n: m[1], bloco: m[2].trim(), descritor: m[3].trim(), a: m[4].trim(), b: m[5].trim() }));
}
