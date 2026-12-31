// O que das olimpíadas vai na exportação e na nuvem (e volta): questões já acertadas, temas já premiados e o melhor
// resultado de cada simulado. O treino ou o simulado no meio fica só no celular. Puro; o painel usa o mesmo arquivo.
const ID = /^[a-z]+_q\d{2,4}$/;
const TEMA = /^[a-z]+:[a-z0-9_-]{1,30}$/;
const SIMULADO = /^[a-z]+:\d{1,2}$/;
const DIA = /^\d{4}-\d{2}-\d{2}$/;
const numero = (x) => (Number.isInteger(x) && x >= 0 && x <= 10000 ? x : null);
const unicos = (lista, teste) => [...new Set((Array.isArray(lista) ? lista : []).filter((x) => typeof x === 'string' && teste.test(x)))].sort().slice(0, 2000);

// Aceita só o que tem o formato certo (arquivo e nuvem podem vir mexidos). null quando não sobra nada.
export function lerResumoOlimpiadas(x) {
  const simulados = (Array.isArray(x?.simulados) ? x.simulados : []).filter((s) => typeof s?.chave === 'string' && SIMULADO.test(s.chave) && numero(s.melhor) !== null)
    .slice(0, 40).map((s) => ({ chave: s.chave, melhor: s.melhor, ...(numero(s.maximo) !== null ? { maximo: s.maximo } : {}), ...(DIA.test(s.dia) ? { dia: s.dia } : {}) }));
  const r = { certas: unicos(x?.certas, ID), temas: unicos(x?.temas, TEMA), simulados };
  return r.certas.length || r.temas.length || r.simulados.length ? r : null;
}

// Do que o aparelho guarda (config "olimpiadas") para o resumo.
export const resumoOlimpiadas = (estado) => lerResumoOlimpiadas({
  certas: Object.keys(estado?.certas ?? {}),
  temas: Object.keys(estado?.temas ?? {}),
  simulados: Object.entries(estado?.simulados ?? {}).map(([chave, s]) => ({ chave, melhor: s.melhor, maximo: s.ultimo?.maximo ?? s.maximo, dia: s.ultimo?.dia ?? s.dia }))
});

// Dois aparelhos: tudo o que qualquer um acertou, e o melhor de cada simulado.
export function juntarOlimpiadas(a, b) {
  const simulados = new Map();
  for (const s of [...(a?.simulados ?? []), ...(b?.simulados ?? [])]) {
    const outro = simulados.get(s.chave);
    if (!outro || s.melhor > outro.melhor) simulados.set(s.chave, s);
  }
  return lerResumoOlimpiadas({ certas: [...(a?.certas ?? []), ...(b?.certas ?? [])], temas: [...(a?.temas ?? []), ...(b?.temas ?? [])], simulados: [...simulados.values()] });
}

// Põe o resumo no que o aparelho guarda, sem mexer no que está em andamento.
export function comResumoOlimpiadas(estado, resumo) {
  const e = { certas: {}, erradas: {}, temas: {}, treinos: {}, simulados: {}, ...(estado ?? {}) };
  const certas = { ...e.certas }, erradas = { ...e.erradas }, temas = { ...e.temas }, simulados = { ...e.simulados };
  for (const id of resumo?.certas ?? []) { certas[id] = true; delete erradas[id]; }
  for (const t of resumo?.temas ?? []) temas[t] = true;
  for (const { chave, melhor, maximo, dia } of resumo?.simulados ?? []) {
    const s = simulados[chave] ?? { aberto: null, ultimo: null };
    simulados[chave] = { ...s, melhor: Math.max(s.melhor ?? 0, melhor), ...(s.ultimo ? {} : { maximo, dia }) };
  }
  return { ...e, certas, erradas, temas, simulados };
}
