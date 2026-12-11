// Liberação das habilidades (Fase 3, parte 3d). Funções puras, sem banco.
// Dois caminhos (planejamento-2027.md, seção 2): o calendário baixado (calendario.json) e o código curto digitado.
// calendario.json: { "versao": "AAAA-MM-DD", "habilidades": [ { "codigo": "9N1.5", "desde": "AAAA-MM-DD" } ] }.
// Código curto: "L-" + 4 letras/números. As 2 primeiras guardam QUANTAS habilidades (na ordem do ano) estão abertas;
// as 2 últimas são uma conferência contra erro de digitação. O painel (Fase 5) usa codigoLiberacao() deste mesmo arquivo.

export const ALFABETO = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 32 símbolos, sem 0, 1, I e O (confundem na leitura)

export function ordenarHabilidades(habilidades) {
  return [...habilidades].sort((a, b) => a.bimestre - b.bimestre || a.ordem - b.ordem);
}

const par = (n) => ALFABETO[(n >> 5) & 31] + ALFABETO[n & 31];
const conferencia = (qtd) => (qtd * 37 + 11) % 1024;

export function codigoLiberacao(qtd) {
  if (!Number.isInteger(qtd) || qtd < 0 || qtd > 1023) throw new RangeError('quantidade fora de 0 a 1023');
  return `L-${par(qtd)}${par(conferencia(qtd))}`;
}

// Lê o que o aluno digitou. Aceita minúsculas, espaços e a falta do "L-". Devolve { valido, qtd, codigo }.
export function lerCodigo(texto) {
  let t = String(texto ?? '').toUpperCase().replace(/[\s-]/g, '');
  if (t.length === 5 && t[0] === 'L') t = t.slice(1); // o "L-" do começo é opcional
  if (t.length !== 4 || [...t].some((c) => !ALFABETO.includes(c))) return { valido: false };
  const valor = (a, b) => (ALFABETO.indexOf(a) << 5) | ALFABETO.indexOf(b);
  const qtd = valor(t[0], t[1]);
  if (valor(t[2], t[3]) !== conferencia(qtd)) return { valido: false };
  return { valido: true, qtd, codigo: codigoLiberacao(qtd) };
}

// Habilidades abertas hoje. calendario: objeto ou null. codigos: [{ codigo, em }] já aceitos pelo aluno.
// Devolve [{ codigo, desde, origem }] na ordem do ano.
export function habilidadesLiberadas({ habilidades, calendario, codigos = [], dia }) {
  const ordem = ordenarHabilidades(habilidades);
  const abertas = new Map();
  for (const h of calendario?.habilidades ?? []) {
    if (h.desde <= dia) abertas.set(h.codigo, { codigo: h.codigo, desde: h.desde, origem: 'calendario' });
  }
  for (const c of codigos) {
    const lido = lerCodigo(c.codigo);
    if (!lido.valido) continue;
    for (const h of ordem.slice(0, lido.qtd)) {
      if (!abertas.has(h.codigo)) abertas.set(h.codigo, { codigo: h.codigo, desde: c.em, origem: 'codigo' });
    }
  }
  const lista = ordem.filter((h) => abertas.has(h.codigo)).map((h) => abertas.get(h.codigo));
  return lista;
}

// Bloco "liberacao" do arquivo de exportação 2.0 (schema, seção 3).
export function montarLiberacao({ liberadas, calendario, codigos = [] }) {
  const origem = codigos.length ? 'codigo' : (calendario ? 'calendario' : null);
  return {
    origem,
    calendario_versao: calendario?.versao ?? null,
    codigos: codigos.map((c) => c.codigo),
    habilidades: liberadas.map((l) => ({ codigo: l.codigo, desde: l.desde }))
  };
}

// A habilidade em que o aluno está: a primeira aberta, com questões, que ainda não foi dominada.
// Se todas estão dominadas, a primeira aberta com questões. Sem nada, null.
export function habilidadeAtual({ liberadas, dominio, comQuestao }) {
  const abertas = liberadas.map((l) => l.codigo).filter((c) => comQuestao.has(c));
  if (!abertas.length) return null;
  const situacao = new Map(dominio.map((d) => [d.habilidade, d.situacao]));
  return abertas.find((c) => situacao.get(c) !== 'dominada') ?? abertas[0];
}
