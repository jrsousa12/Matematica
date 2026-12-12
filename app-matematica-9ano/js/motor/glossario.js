// Glossário (F4.2). Funções puras, sem tela nem banco: busca de termos e escolha do que sublinhar numa tela de lição.
// Os dados vêm de js/data/glossario.json: { termos: [{ id, termo, formas[], definicao, exemplo, bimestre }] }.

// Minúsculas e sem acento, para a busca achar "funcao" e "função".
export const normalizar = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

// Termos que casam com o texto digitado (no nome, nas outras formas ou na explicação), em ordem alfabética.
export function buscarTermos(termos, consulta) {
  const q = normalizar(consulta);
  const ordenados = [...termos].sort((a, b) => normalizar(a.termo).localeCompare(normalizar(b.termo)));
  if (!q) return ordenados;
  const nomes = (t) => [t.termo, ...(t.formas ?? [])].map(normalizar);
  return ordenados.filter((t) => nomes(t).some((n) => n.includes(q)) || normalizar(t.definicao).includes(q));
}

// Pares { id, forma } para sublinhar: o nome e as outras formas de cada termo, das mais longas às mais curtas
// (assim "fração equivalente" ganha de "fração").
export function formasParaSublinhar(termos) {
  const pares = termos.flatMap((t) => [t.termo, ...(t.formas ?? [])].map((forma) => ({ id: t.id, forma })));
  return pares.sort((a, b) => b.forma.length - a.forma.length);
}

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Procura, num texto simples, a 1ª ocorrência livre de cada termo (palavra inteira, sem diferenciar maiúscula).
// Devolve [{ id, inicio, fim }] em ordem de posição, sem sobreposição.
export function acharTermos(texto, pares, jaUsados = new Set()) {
  const achados = [];
  for (const { id, forma } of pares) {
    if (jaUsados.has(id) || achados.some((a) => a.id === id)) continue;
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapar(forma)}(?![\\p{L}\\p{N}])`, 'giu');
    for (const m of texto.matchAll(re)) { // a 1ª ocorrência que não esbarra num termo já marcado
      const inicio = m.index, fim = m.index + m[0].length;
      if (achados.some((a) => inicio < a.fim && fim > a.inicio)) continue;
      achados.push({ id, inicio, fim });
      break;
    }
  }
  return achados.sort((a, b) => a.inicio - b.inicio);
}
