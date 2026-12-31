// Ligar o celular com o código do professor e enviar o progresso sozinho. A fila é o próprio banco: cada dia de estudo
// tem uma marca, e o que não tem a marca do último envio ainda falta ir. Nada se perde se o app fechar no meio.
import { nuvemExiste } from './config.js';
import { criarLogin, renovarLogin, lerDocumento, gravar } from './rede.js';
import { lerNuvem, criarNuvem, mudarNuvem } from '../db/nuvem-repo.js';
import { separarPacotes, pendencias, agruparCodigo } from '../motor/nuvem.js';
import { gerarSnapshot } from '../export/snapshot.js';
import { obterPerfil } from '../db/progress-repo.js';
import { prepararEnvio } from '../db/juntar-repo.js';
import { aplicar, baixar, raizDe, receber } from './receber.js';
import { buscarCorrecoes } from './correcoes.js';
import { buscarCalendario } from './calendario.js';
import { gravarTudo, outroGravou } from './lotes.js';
import { hoje, isoLocal } from '../util/datas.js';

export const AVISO = 'mat9-nuvem'; // evento na janela quando a situação do envio muda
export const CHEGOU = 'mat9-chegou'; // evento: entrou estudo do outro celular, as telas abertas mudam
const VALIDADE_MS = 50 * 60 * 1000;
const TENTATIVAS = 3;

let cracha = null; // { uid, token, ate }: só na memória
let enviando = Promise.resolve();

async function obterToken(nuvem) {
  if (cracha?.uid === nuvem.uid && performance.now() < cracha.ate) return cracha.token;
  const r = await renovarLogin(nuvem.renovar);
  await mudarNuvem(nuvem.uid, { renovar: r.renovar });
  cracha = { uid: nuvem.uid, token: r.token, ate: performance.now() + VALIDADE_MS };
  return cracha.token;
}

// Uma vez por vez; pedido feito no meio de um envio roda logo depois, para levar o que acabou de ser respondido.
function naFila(tarefa) {
  const minha = enviando.catch(() => {}).then(tarefa);
  enviando = minha;
  return minha;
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
    await mudarNuvem(uid, { turma, aluno, estado: 'ligado', recebido: false, ultimo_envio: null, enviados: {}, visto: null, cursor: null, correcoes: null, chegou: null });
    return { ok: true };
  } catch (erro) { return recusa(erro); }
}

// Busca o que o outro celular fez, junta e só então envia. Outro celular gravou no meio: busca e tenta de novo.
async function enviarAgora() {
  try {
    for (let vez = 0; vez < TENTATIVAS; vez++) {
      const nuvem = await lerNuvem();
      if (nuvem?.estado !== 'ligado' || !(await obterPerfil())) return 'fora';
      const token = await obterToken(nuvem);
      const chegou = await receber({ nuvem, token }, vez > 0);
      if (chegou) outroGravou();
      if (chegou && (chegou.missoes || chegou.xp)) window.dispatchEvent(new CustomEvent(CHEGOU));
      const { arquivo, contas } = await prepararEnvio(raizDe(nuvem));
      const atual = await lerNuvem();
      const pacotes = separarPacotes(arquivo, contas);
      const falta = pendencias(pacotes, atual.enviados, hoje());
      if (!falta.situacao && !falta.dias.length) {
        if (!atual.ultimo_envio) await mudarNuvem(atual.uid, { ultimo_envio: isoLocal() });
        return 'em_dia';
      }
      try {
        return (await gravarTudo({ nuvem: atual, token, raiz: raizDe(nuvem) }, falta.dias, pacotes.situacao)) ? 'parcial' : 'em_dia';
      } catch (erro) { if (erro.tipo !== 'mudou') throw erro; }
    }
    return 'rede';
  } catch (erro) { return falhou(erro); }
}

// 'depois': o aluno está no meio de uma prática; ao terminar, o app tenta de novo sozinho.
async function falhou(erro) {
  const nuvem = await lerNuvem();
  let perdeu = ['desligado', 'login'].includes(erro.tipo);
  if (erro.tipo === 'negado') perdeu = await obterToken(nuvem).then((t) => lerVinculo(t, nuvem.uid)).then((v) => !v, () => false);
  cracha = null;
  if (perdeu) { await mudarNuvem(nuvem.uid, { estado: 'desligado' }); return 'desligado'; }
  if (!erro.tipo) console.error(erro);
  return erro.tipo === 'depois' ? 'depois' : 'rede';
}

// ---------- Primeiro recebimento, com telas (ui/ligar-juntar.js)
let baixado = null;
const contexto = async () => { const nuvem = await lerNuvem(); return { nuvem, token: await obterToken(nuvem) }; };

// Traz o que está na nuvem, sem juntar ainda. { ok, tinha } ou { ok: false, motivo }
export const buscarProgresso = (aoAndar) => naFila(async () => {
  try {
    const ctx = await contexto();
    baixado = await baixar({ ...ctx, nuvem: { ...ctx.nuvem, visto: null, cursor: null } }, { aoAndar });
    if (!baixado.tinha) await mudarNuvem(ctx.nuvem.uid, { recebido: true });
    return { ok: true, tinha: baixado.tinha };
  } catch (erro) { return { ok: false, motivo: await falhou(erro) }; }
});

// Junta com o que está neste celular. perfilNovo: { nome, turma_codigo } no celular sem cadastro.
// { ok, daqui, nuvem, agora } ou { ok: false, motivo }
export const juntarProgresso = (perfilNovo) => naFila(async () => {
  try {
    return { ok: true, ...(await aplicar(await contexto(), baixado, perfilNovo)) };
  } catch (erro) { return { ok: false, motivo: await falhou(erro) }; }
});

export async function enviar() {
  if (!nuvemExiste()) return 'fora';
  const resultado = await naFila(enviarAgora);
  // Correções do professor: sem internet, ou com as regras antigas no banco, ficam para a próxima vez.
  if (['em_dia', 'parcial'].includes(resultado)) await naFila(async () => buscarCorrecoes(await contexto())).catch((e) => { if (!e.tipo) console.error(e); });
  // A liberação publicada pelo painel: com o que ela mudar, as telas abertas se atualizam.
  if (['em_dia', 'parcial'].includes(resultado) && await naFila(async () => buscarCalendario(await contexto())).catch(() => false)) {
    window.dispatchEvent(new CustomEvent(CHEGOU));
  }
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

// Para o cartão do Perfil: { estado, turma, aluno, recebido, ultimo_envio, chegou, dias } (dias que ainda faltam ir).
export async function situacaoDoEnvio() {
  const nuvem = nuvemExiste() ? await lerNuvem() : null;
  if (!nuvem) return { estado: nuvemExiste() ? 'login' : 'sem_nuvem' };
  if (nuvem.estado !== 'ligado' || !(await obterPerfil())) return nuvem;
  const falta = pendencias(separarPacotes(await gerarSnapshot()), nuvem.enviados, hoje());
  return { ...nuvem, dias: falta.dias.length };
}
