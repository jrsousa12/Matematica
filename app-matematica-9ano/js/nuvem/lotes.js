// Grava na nuvem sem passar por cima do outro celular (Firebase N4). Dia novo só entra se ainda não existir. Dia que já
// está lá só muda junto com a situação do aluno, e ela só é aceita se ninguém gravou depois da última leitura ("visto").
import { ErroNuvem, gravar, lerDocumento } from './rede.js';
import { mudarNuvem } from '../db/nuvem-repo.js';
import { isoLocal } from '../util/datas.js';

const DIAS_POR_VEZ = 5;
const PAUSA_MS = 3500; // o banco recusa duas gravações do mesmo documento em menos de 3 s
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let ultimaSituacao = -Infinity;
// O outro celular pode ter gravado agora mesmo: a pausa vale para ele também, senão o banco recusa por ser cedo demais.
export const outroGravou = () => { ultimaSituacao = performance.now(); };

const fatias = (lista) => Array.from({ length: Math.ceil(lista.length / DIAS_POR_VEZ) }, (_, i) => lista.slice(i * DIAS_POR_VEZ, (i + 1) * DIAS_POR_VEZ));

async function gravarLote(ctx, dias, situacao) {
  const escritas = dias.map((d) => ({ caminho: `${ctx.raiz}/dias/${d.dia}`, dados: d.campos, hora: 'enviado_em', novo: d.novo }));
  if (situacao) {
    escritas.push({ caminho: ctx.raiz, dados: situacao.campos, hora: 'enviado_em', novo: !ctx.visto, versao: ctx.visto });
    await espera(Math.max(0, ultimaSituacao + PAUSA_MS - performance.now()));
  }
  const versoes = await gravar(ctx.token, escritas);
  dias.forEach((d) => { ctx.enviados[d.dia] = d.marca; });
  if (situacao) {
    ultimaSituacao = performance.now();
    ctx.visto = versoes.at(-1);
    ctx.enviados.situacao = situacao.marca;
  }
  await mudarNuvem(ctx.nuvem.uid, { enviados: ctx.enviados, visto: ctx.visto, ultimo_envio: isoLocal() });
}

// Recusado, com vários dias juntos: tenta um por um, para um dia com defeito não segurar os outros.
async function tentarLote(ctx, dias, situacao) {
  try { await gravarLote(ctx, dias, situacao); return; } catch (erro) { if (erro.tipo !== 'negado') throw erro; }
  if (!(await lerDocumento(ctx.token, `vinculos/${ctx.nuvem.uid}`))) throw new ErroNuvem('desligado');
  if (situacao && ((await lerDocumento(ctx.token, ctx.raiz))?.versao ?? null) !== ctx.visto) throw new ErroNuvem('mudou');
  if (dias.length + (situacao ? 1 : 0) === 1) { ctx.recusados += 1; return; }
  const [novos, velhos] = [dias.filter((d) => d.novo), dias.filter((d) => !d.novo)];
  for (const d of novos) await tentarLote(ctx, [d], null);
  if (situacao && velhos.length === 1 && !novos.length) { ctx.recusados += 1; velhos.pop(); } // o defeito é do dia: a situação vai sem ele
  if (situacao) for (const grupo of velhos.length ? velhos.map((d) => [d]) : [[]]) await tentarLote(ctx, grupo, situacao);
}

// ctx: { nuvem, token, raiz }. Devolve quantos itens o banco recusou; lança 'mudou' se o outro celular gravou antes.
export async function gravarTudo({ nuvem, token, raiz }, dias, situacao) {
  const ctx = { nuvem, token, raiz, visto: nuvem.visto ?? null, enviados: { ...nuvem.enviados }, recusados: 0 };
  const marcados = dias.map((d) => ({ ...d, novo: !nuvem.enviados[d.dia] }));
  const novos = fatias(marcados.filter((d) => d.novo));
  const ultimos = novos.pop() ?? [];
  for (const lote of novos) await tentarLote(ctx, lote, null);
  const resto = fatias([...ultimos, ...marcados.filter((d) => !d.novo)]);
  for (const lote of resto.length ? resto : [[]]) await tentarLote(ctx, lote, situacao);
  return ctx.recusados;
}
