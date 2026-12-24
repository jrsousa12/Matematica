// Modo avião das imagens (Fase 6, passo 6.1d): decide o que baixar e o que apagar. Função pura.
// indice: o indice.json publicado ({ bimestres: [{ numero, imagens? }], habilidades: [{ codigo, bimestre }] }).
// liberadas: códigos das habilidades abertas hoje. guardadas: caminhos "<hab>/<arquivo>.svg" que já estão no aparelho.
// Baixa as imagens dos bimestres que têm alguma habilidade liberada (decisão 2 do plano) e apaga as que saíram do conteúdo.

export function planoImagens({ indice, liberadas = [], guardadas = [] }) {
  const porBimestre = new Map((indice?.bimestres ?? []).map((b) => [b.numero, b.imagens ?? []]));
  const todas = new Set([...porBimestre.values()].flat());
  const abertos = new Set((indice?.habilidades ?? []).filter((h) => liberadas.includes(h.codigo)).map((h) => h.bimestre));
  const alvo = [...abertos].sort((a, b) => a - b).flatMap((n) => porBimestre.get(n) ?? []);
  const tenho = new Set(guardadas);
  return { baixar: alvo.filter((c) => !tenho.has(c)), apagar: guardadas.filter((c) => !todas.has(c)) };
}
