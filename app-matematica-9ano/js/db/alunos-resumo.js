// Celular compartilhado: a sequência de cada aluno, para a tela "Quem vai estudar?". Só lê: abre o banco do aluno,
// olha o progresso e fecha. Não cria banco para quem ainda não começou nem gasta proteção de ninguém.
import { nomeDoBanco } from '../util/aluno-ativo.js';
import { hoje } from '../util/datas.js';
import { avaliarDiasPerdidos } from '../motor/streak.js';
import { escolherCalendario } from '../motor/calendario-nuvem.js';
import { normalizarLoja } from '../motor/loja.js';

/* global Dexie */

// O código (RA) do aluno n, para "Esqueci a senha"; null para quem ainda não fez o cadastro. Se o banco não abrir, o erro
// sobe: a tela não pode confundir "sem cadastro" com "não consegui ler".
export async function codigoDoAluno(n) {
  const nome = nomeDoBanco(n);
  if (!(await Dexie.exists(nome))) return null;
  const banco = await new Dexie(nome).open();
  try { return (await banco.table('perfil').get('aluno'))?.ra ?? null; } finally { banco.close(); }
}

// Dias da sequência hoje, ou null para quem ainda não fez o cadastro (ou se o banco não abrir).
export async function sequenciaDoAluno(n) {
  const nome = nomeDoBanco(n);
  let banco = null;
  try {
    if (!(await Dexie.exists(nome))) return null;
    banco = await new Dexie(nome).open();
    const ler = async (loja, chave) => banco.table(loja).get(chave);
    if (!(await ler('perfil', 'aluno'))) return null;
    const progresso = await ler('progresso', 'aluno');
    const [freeze, loja, arquivo, nuvem] = await Promise.all(['freeze_automatico', 'loja', 'calendario', 'calendario_nuvem']
      .map(async (c) => (await ler('config', c))?.value));
    const { progresso: p } = avaliarDiasPerdidos(progresso, hoje(), freeze !== false, normalizarLoja(loja).protecoes, escolherCalendario(arquivo, nuvem)?.pausas);
    return p.streak_atual || 0;
  } catch {
    return null;
  } finally {
    banco?.close();
  }
}
