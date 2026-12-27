// Busca na nuvem o que o outro celular fez (Firebase N4). Só lê os dias que mudaram, e o que já baixou fica guardado:
// se a internet cair no meio, continua de onde parou. Quem junta é js/db/juntar-repo.js.
import { ErroNuvem, lerDias, lerDocumento, listarDias } from './rede.js';
import { mudarNuvem } from '../db/nuvem-repo.js';
import { juntarNoBanco } from '../db/juntar-repo.js';
import { definirConfig, obterConfig } from '../db/progress-repo.js';
import { arquivoIntegro } from '../export/restaurar-2.js';
import { marcasDosDias, remontar } from '../motor/nuvem.js';
import { rotinaDiaria } from '../motor/sessao-fim.js';

const POR_VEZ = 10;
const BAIXADO = 'nuvem_baixado'; // { raiz, dias: { '2027-03-01': documento } }
export const raizDe = ({ turma, aluno }) => `turmas/${turma}/alunos/${aluno}`;

// No meio de uma prática o progresso está sendo gravado a cada resposta: juntar fica para quando ela acabar.
const emPratica = () => /^#\/(pratica|desafio)/.test(location.hash);

// { tinha: false } quando não há nada na nuvem; { igual: true } quando nada mudou desde a última vez.
// tudo: confere os dias mesmo que a situação não tenha mudado. aoAndar(feitos, total) move a barra.
export async function baixar({ nuvem, token }, { tudo = false, aoAndar = () => {} } = {}) {
  const raiz = raizDe(nuvem);
  const situacao = await lerDocumento(token, raiz);
  if (!situacao && !tudo) return { tinha: false };
  if (!tudo && situacao.versao === nuvem.visto) return { tinha: true, igual: true };
  const lista = await listarDias(token, raiz, nuvem.cursor);
  const guardado = await obterConfig(BAIXADO);
  const dias = guardado?.raiz === raiz ? guardado.dias : {};
  const falta = lista.filter((d) => dias[d.id]?.enviado_em !== d.enviado_em).map((d) => d.id);
  aoAndar(lista.length - falta.length, lista.length);
  for (let i = 0; i < falta.length; i += POR_VEZ) {
    for (const d of await lerDias(token, raiz, falta.slice(i, i + POR_VEZ))) dias[d.id] = d;
    await definirConfig(BAIXADO, { raiz, dias });
    aoAndar(lista.length - falta.length + Math.min(falta.length, i + POR_VEZ), lista.length);
  }
  return { tinha: Boolean(situacao), situacao, dias: lista.map((d) => dias[d.id]).filter(Boolean) };
}

const maisNovo = (dias, antes) => dias.reduce((a, d) => (!a || Date.parse(d.enviado_em) > Date.parse(a) ? d.enviado_em : a), antes ?? null);

// Junta o que foi baixado. Devolve o resumo de juntarNoBanco, com "nuvem" (XP que estava lá).
export async function aplicar({ nuvem }, { situacao, dias }, perfilNovo) {
  if (emPratica()) throw new ErroNuvem('depois');
  let arquivo = null;
  try { arquivo = remontar(situacao, dias); } catch { /* texto quebrado: recusado logo abaixo */ }
  if (!arquivoIntegro(arquivo)) throw new ErroNuvem('defeito');
  const r = await juntarNoBanco({ uid: nuvem.uid, raiz: raizDe(nuvem), nuvem: arquivo, dias, perfilNovo,
    marcas: { visto: situacao.versao, cursor: maisNovo(dias, nuvem.cursor) } });
  if (!r) throw new ErroNuvem('depois');
  await definirConfig(BAIXADO, null);
  await rotinaDiaria(); // dias seguidos, habilidade da vez e conquistas com o progresso junto
  return { ...r, nuvem: situacao.progresso.xp_total };
}

// Antes de cada envio. Devolve o que chegou ({ missoes, xp }) ou null.
export async function receber(ctx, tudo) {
  const b = await baixar(ctx, { tudo });
  if (b.igual) return null;
  if (!b.tinha) { // nada na nuvem, ou só dias soltos de um envio que parou no meio: o envio completa
    await mudarNuvem(ctx.nuvem.uid, { visto: null, recebido: true, enviados: { ...ctx.nuvem.enviados, ...marcasDosDias(b.dias ?? []) } });
    return null;
  }
  return (await aplicar(ctx, b)).chegou;
}
