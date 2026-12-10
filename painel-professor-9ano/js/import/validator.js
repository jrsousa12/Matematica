// Validação de arquivos de exportação dos alunos, em 4 níveis (função pura, sem banco).
//   Nível 1: o arquivo é um JSON válido e um objeto.
//   Nível 2: versão aceita e estrutura (perfil, progresso e listas obrigatórias).
//   Nível 3: tipos e valores dos campos (regras-1.js para o schema 1.0, regras-2.js para o 2.0).
//   Nível 4: o arquivo pertence à turma configurada no painel.
// Se um nível falha, os seguintes não são avaliados. Se passa, ainda pode haver avisos leves.

import { gerarAvisos } from './avisos.js';
import { ehObjeto } from './regras-comuns.js';
import { estrutura1, valores1 } from './regras-1.js';
import { estrutura2, valores2 } from './regras-2.js';

const REGRAS = {
  '1.0': { estrutura: estrutura1, valores: valores1 },
  '2.0': { estrutura: estrutura2, valores: valores2 }
};

// Versões que o validador conhece.
export const VERSOES_CONHECIDAS = Object.keys(REGRAS);
// Versões que o painel já sabe guardar no banco e mostrar. O 2.0 entra quando o painel passar a usar
// as habilidades (até lá, o validador confere o 2.0, mas a importação recusa com mensagem clara).
export const VERSOES_IMPORTAVEIS = ['1.0'];

function nivel1(texto) {
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    return { erros: ['O arquivo não é um JSON válido (pode estar incompleto ou corrompido).'] };
  }
  if (!ehObjeto(dados)) return { erros: ['O arquivo é um JSON, mas não é um objeto de exportação.'] };
  return { dados, erros: [] };
}

function nivel2(s, versoes) {
  if (s.schema_version === undefined) return ['Não é um arquivo de exportação do app (falta "schema_version").'];
  if (!versoes.includes(s.schema_version) && REGRAS[s.schema_version]) {
    return [`O arquivo está no formato novo (${s.schema_version}, app de 2027), que o painel ainda não importa.`];
  }
  if (!versoes.includes(s.schema_version)) {
    return [`Versão de schema não suportada: ${s.schema_version} (o painel lê ${versoes.join(' e ')}).`];
  }
  return REGRAS[s.schema_version].estrutura(s);
}

const nivel3 = (s) => REGRAS[s.schema_version].valores(s).slice(0, 10);

function nivel4(s, turmaEsperada) {
  if (s.turma_codigo === turmaEsperada) return [];
  return [`O arquivo é da turma ${s.turma_codigo}, mas o painel está configurado para ${turmaEsperada}.`];
}

// Retorna { ok, nivel_falha, erros[], avisos[], snapshot, ra }. Nunca lança exceção.
export function validarSnapshot(texto, { turma_codigo, agora = new Date(), versoes = VERSOES_CONHECIDAS } = {}) {
  const etapas = [
    () => nivel1(texto),
    (r) => ({ erros: nivel2(r.dados, versoes) }),
    (r) => ({ erros: nivel3(r.dados) }),
    (r) => ({ erros: nivel4(r.dados, turma_codigo) })
  ];
  const estado = {};
  for (let i = 0; i < etapas.length; i++) {
    const r = etapas[i](estado);
    if (r.dados) estado.dados = r.dados;
    if (r.erros.length) return { ok: false, nivel_falha: i + 1, erros: r.erros, avisos: [], snapshot: null, ra: estado.dados?.perfil?.ra ?? null };
  }
  const snapshot = estado.dados;
  return { ok: true, nivel_falha: 0, erros: [], avisos: gerarAvisos(snapshot, agora), snapshot, ra: snapshot.perfil.ra.trim() };
}
