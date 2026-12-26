// Ligar o celular com o código do professor e enviar o progresso sozinho. A fila é o próprio banco: cada dia de estudo
// tem uma marca, e o que não tem a marca do último envio ainda falta ir. Nada se perde se o app fechar no meio.
import { nuvemExiste } from './config.js';
import { criarLogin, renovarLogin, lerDocumento, gravar } from './rede.js';
import { lerNuvem, criarNuvem, mudarNuvem } from '../db/nuvem-repo.js';
import { separarPacotes, pendencias, agruparCodigo } from '../motor/nuvem.js';
import { gerarSnapshot } from '../export/snapshot.js';
import { hoje, isoLocal } from '../util/datas.js';

export const AVISO = 'mat9-nuvem'; // evento na janela quando a situação do envio muda
const DIAS_POR_VEZ = 5;
const VALIDADE_MS = 50 * 60 * 1000;
const PAUSA_MS = 3500; // o banco recusa duas gravações do mesmo documento em menos de 3 s
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

let cracha = null; // { uid, token, ate }: só na memória
let enviando = null;
let ultimaGravacao = -Infinity;

async function obterToken(nuvem) {
  if (cracha?.uid === nuvem.uid && performance.now() < cracha.ate) return cracha.token;
  const r = await renovarLogin(nuvem.renovar);
  await mudarNuvem(nuvem.uid, { renovar: r.renovar });
  cracha = { uid: nuvem.uid, token: r.token, ate: performance.now() + VALIDADE_MS };
  return cracha.token;
}

// O login anônimo é reaproveitado: tentar vários códigos não cria um login por tentativa.
async function entrar() {
  const atual = await lerNuvem();
  if (atual) {
    try { return { uid: atual.uid, token: await obterToken(atual) }; } catch (erro) { if (erro.tipo !== 'login') throw erro; }
  }
  const { uid, renovar, token } = await criarLogin();
  await criarNuvem({ uid, renovar, estado: 'login', enviados: {} });
  cracha = { uid, token, ate: performance.now() + VALIDADE_MS };
  return { uid, token };
}

function recusa(erro) {
  cracha = null; // o próximo pedido começa com crachá novo
  return { ok: false, motivo: erro.tipo === 'negado' ? 'recusado' : 'rede' };
}
const lerVinculo = (token, uid) => lerDocumento(token, `vinculos/${uid}`);

// Passo 1: de quem é o código? Não gasta o código. { ok, turma, aluno } ou { ok: false, motivo: 'recusado' | 'rede' }
export async function abrirCodigo(codigo) {
  try {
    const convite = agruparCodigo(codigo);
    const { uid, token } = await entrar();
    try {
      const { turma, aluno } = await lerDocumento(token, `convites/${convite}`);
      return { ok: true, turma, aluno };
    } catch (erro) {
      const v = await lerVinculo(token, uid); // código já gasto por este mesmo celular, com a resposta perdida no caminho
      if (v?.convite !== convite) throw erro;
      return { ok: true, turma: v.turma, aluno: v.aluno };
    }
  } catch (erro) { return recusa(erro); }
}

// Passo 2: o aluno confirmou. Gasta o código e cria o vínculo na mesma gravação.
export async function ligarCelular(codigo, { turma, aluno }) {
  const convite = agruparCodigo(codigo);
  try {
    const { uid, token } = await entrar();
    try {
      await gravar(token, [
        { caminho: `vinculos/${uid}`, dados: { turma, aluno, convite }, hora: 'criado_em', novo: true },
        { caminho: `convites/${convite}`, dados: { usado_por: uid }, so: ['usado_por'], hora: 'usado_em' }
      ]);
    } catch (erro) {
      // A resposta pode ter se perdido no caminho depois de gravar: vale o que está no banco.
      const v = await lerVinculo(token, uid);
      if (v?.convite !== convite) throw erro;
    }
    await mudarNuvem(uid, { turma, aluno, estado: 'ligado', ultimo_envio: null, enviados: {} });
    return { ok: true };
  } catch (erro) { return recusa(erro); }
}

// Grava um lote. Recusado, com vários dias juntos: tenta um por um, para um dia com defeito não segurar os outros.
async function gravarLote(ctx, lote) {
  try {
    await gravar(ctx.token, lote.map((x) => ({ caminho: x.caminho, dados: x.campos, hora: 'enviado_em' })));
  } catch (erro) {
    if (erro.tipo !== 'negado') throw erro;
    if (!(await lerVinculo(ctx.token, ctx.nuvem.uid))) throw Object.assign(erro, { tipo: 'desligado' });
    if (lote.length === 1) { ctx.recusados += 1; return; }
    for (const x of lote) await gravarLote(ctx, [x]);
    return;
  }
  lote.forEach((x) => { ctx.enviados[x.chave] = x.marca; });
  await mudarNuvem(ctx.nuvem.uid, { enviados: ctx.enviados, ultimo_envio: isoLocal() });
}

async function enviarAgora() {
  const nuvem = await lerNuvem();
  if (nuvem?.estado !== 'ligado') return 'fora';
  const pacotes = separarPacotes(await gerarSnapshot());
  const falta = pendencias(pacotes, nuvem.enviados, hoje());
  if (!falta.situacao && !falta.dias.length) return 'em_dia';
  const raiz = `turmas/${nuvem.turma}/alunos/${nuvem.aluno}`;
  const itens = falta.dias.map((d) => ({ ...d, chave: d.dia, caminho: `${raiz}/dias/${d.dia}` }));
  const lotes = [];
  for (let i = 0; i < itens.length; i += DIAS_POR_VEZ) lotes.push(itens.slice(i, i + DIAS_POR_VEZ));
  if (falta.situacao) lotes.push([{ ...pacotes.situacao, chave: 'situacao', caminho: raiz }]);
  try {
    const ctx = { nuvem, token: await obterToken(nuvem), enviados: { ...nuvem.enviados }, recusados: 0 };
    await espera(Math.max(0, ultimaGravacao + PAUSA_MS - performance.now()));
    for (const lote of lotes) await gravarLote(ctx, lote);
    return ctx.recusados ? 'parcial' : 'em_dia';
  } catch (erro) {
    cracha = null;
    if (!['desligado', 'login'].includes(erro.tipo)) return 'rede';
    await mudarNuvem(nuvem.uid, { estado: 'desligado' });
    return 'desligado';
  } finally { ultimaGravacao = performance.now(); }
}

// Uma vez por vez; pedido feito no meio de um envio roda logo depois, para levar o que acabou de ser respondido.
export async function enviar() {
  if (!nuvemExiste()) return 'fora';
  const minha = (enviando || Promise.resolve()).catch(() => {}).then(enviarAgora);
  enviando = minha;
  const resultado = await minha;
  window.dispatchEvent(new CustomEvent(AVISO, { detail: resultado }));
  return resultado;
}

// Em segundo plano: nunca atrapalha o estudo.
export const enviarDepois = () => { enviar().catch((e) => console.warn('nuvem', e)); };

export function ligarEnvioAutomatico() {
  if (!nuvemExiste()) return;
  window.addEventListener('online', enviarDepois);
  enviarDepois();
}

// Para o cartão do Perfil: { estado, turma, aluno, ultimo_envio, dias } (dias que ainda faltam ir).
export async function situacaoDoEnvio() {
  const nuvem = nuvemExiste() ? await lerNuvem() : null;
  if (!nuvem) return { estado: nuvemExiste() ? 'login' : 'sem_nuvem' };
  if (nuvem.estado !== 'ligado') return nuvem;
  const falta = pendencias(separarPacotes(await gerarSnapshot()), nuvem.enviados, hoje());
  return { ...nuvem, dias: falta.dias.length };
}
