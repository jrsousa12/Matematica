// Desafio do bimestre (P6b): o que o aluno fez em cada desafio fica em config "desafios" (sem tabela nova),
// um registro por código: { codigo, bimestre, tentativas: [{ acertos, total, dia }] }. Regras em motor/desafio.js.
// Zerar o progresso apaga tudo junto com o resto da config.

import * as repo from './progress-repo.js';
import { obterCalendario } from './hab-repo.js';
import { novoDesafio, registrarTentativa, parAtivo } from '../motor/desafio.js';
import { situacaoDoPar } from '../motor/par.js';
import { hoje } from '../util/datas.js';

const CHAVE = 'desafios';

const todos = async () => (await repo.obterConfig(CHAVE)) || {};

export const listarDesafios = async () => Object.values(await todos());
export const obterDesafio = async (codigo) => (await todos())[codigo] || null;

// Abre o desafio do código lido (ver lerCodigoDesafio): devolve o que já existe ou cria um vazio e grava.
export async function abrirDesafio(lido) {
  const guardados = await todos();
  if (guardados[lido.codigo]) return guardados[lido.codigo];
  const novo = novoDesafio(lido);
  await repo.definirConfig(CHAVE, { ...guardados, [lido.codigo]: novo });
  return novo;
}

// Soma a tentativa feita hoje. Código que nunca foi aberto, tentativa sobrando zero ou total 0: devolve o estado sem mudar.
export async function gravarTentativa(codigo, { acertos, total }) {
  const guardados = await todos();
  const atual = guardados[codigo];
  if (!atual) return null;
  const novo = registrarTentativa(atual, { acertos, total, dia: hoje() });
  if (novo !== atual) {
    await repo.definirConfig(CHAVE, { ...guardados, [codigo]: novo });
    await repo.registrarEvento('desafio_tentativa', { codigo, tentativa: novo.tentativas.length, acertos, total });
  }
  return novo;
}

// Bimestres com o par astronauta + tatu-bola ativo hoje (liberou e ainda no prazo). Lista de números de bimestre.
export async function bimestresComPar() {
  const [lista, calendario] = await Promise.all([listarDesafios(), obterCalendario()]);
  const dia = hoje();
  return [...new Set(lista.filter((d) => parAtivo(d, calendario, dia)).map((d) => d.bimestre))].sort((a, b) => a - b);
}

// P6e: o par ativo hoje e os desafios já concluídos ({ ativo, concluidos }, ver motor/par.js).
export async function situacaoPar() {
  const [lista, calendario] = await Promise.all([listarDesafios(), obterCalendario()]);
  return situacaoDoPar(lista, calendario, hoje());
}
