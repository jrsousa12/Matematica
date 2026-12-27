// Missões do dia (P5b): o estado de hoje fica em config "missoes_dia" (como os jogos), sem tabela nova no banco.
// O sorteio acontece na primeira vez do dia (ao abrir a Início ou no primeiro acontecimento que conta).
// As regras ficam em motor/missoes-dia.js; aqui só se lê, sorteia e grava.

import * as repo from './progress-repo.js';
import * as hab from './hab-repo.js';
import { anotarFeito } from './conquistas-repo.js';
import { contexto, missoesDoDia, registrar, progresso } from '../motor/missoes-dia.js';
import { hoje } from '../util/datas.js';

const CHAVE = 'missoes_dia';

// Estado de hoje: o guardado, se for de hoje; senão sorteia com o que o aluno consegue fazer hoje e grava.
async function estadoDeHoje(dia) {
  const guardado = await repo.obterConfig(CHAVE);
  if (guardado?.dia === dia) return guardado;
  const [estado, licoes, perfil] = await Promise.all([hab.carregarEstado(), hab.listarLicoesHab(), repo.obterPerfil()]);
  const novo = missoesDoDia(null, dia, contexto(estado, licoes), perfil?.ra || '');
  await repo.definirConfig(CHAVE, novo);
  return novo;
}

// Para a tela: { lista, cumpridas, todas } (ver progresso() no motor).
export const obterMissoesHoje = async () => progresso(await estadoDeHoje(hoje()));

// Soma um ou mais acontecimentos (ver registrar() no motor) às missões de hoje.
export async function contarMissao(...eventos) {
  const dia = hoje();
  const estado = eventos.reduce((e, ev) => registrar(e, ev, dia), await estadoDeHoje(dia));
  await repo.definirConfig(CHAVE, estado);
  const p = progresso(estado);
  if (p.todas) await anotarFeito('dias', dia); // conquista "Dia completo"
  return p;
}
