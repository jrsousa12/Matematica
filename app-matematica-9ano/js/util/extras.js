// Leitor dos arquivos de conteúdo extra de js/data/ (glossário, curiosidades, cartas e atividades abertas). Lê uma vez por abertura do app;
// sem rede, o service worker entrega a cópia guardada. Se falhar, devolve null e a tela some sem travar o app.

const lidos = new Map();

export function carregarExtra(arquivo) {
  if (!lidos.has(arquivo)) {
    lidos.set(arquivo, fetch(`js/data/${arquivo}`, { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(arquivo); return r.json(); })
      .catch(() => { lidos.delete(arquivo); return null; }));
  }
  return lidos.get(arquivo);
}

export const carregarGlossario = async () => (await carregarExtra('glossario.json'))?.termos ?? [];
export const carregarCartas = async () => (await carregarExtra('cartas.json'))?.cartas ?? [];
export const carregarCuriosidades = async () => (await carregarExtra('curiosidades.json'))?.curiosidades ?? [];
export const carregarAbertas = async () => (await carregarExtra('2027/abertas.json')) ?? [];
export const carregarOlimpiadas = async () => (await carregarExtra('2027/olimpiadas.json')) ?? [];
export const carregarFalas = async () => (await carregarExtra('falas.json'));
