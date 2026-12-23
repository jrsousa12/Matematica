// Celular compartilhado: a sequência de cada aluno, para a tela "Quem vai estudar?". Só lê: abre o banco do aluno,
// olha o progresso e fecha. Não cria banco para quem ainda não começou nem gasta proteção de ninguém.
import { nomeDoBanco } from '../util/aluno-ativo.js';
import { hoje } from '../util/datas.js';
import { avaliarDiasPerdidos } from '../motor/streak.js';
import { normalizarLoja } from '../motor/loja.js';

/* global Dexie */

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
    const [freeze, loja, calendario] = await Promise.all(['freeze_automatico', 'loja', 'calendario']
      .map(async (c) => (await ler('config', c))?.value));
    const { progresso: p } = avaliarDiasPerdidos(progresso, hoje(), freeze !== false, normalizarLoja(loja).protecoes, calendario?.pausas);
    return p.streak_atual || 0;
  } catch {
    return null;
  } finally {
    banco?.close();
  }
}
