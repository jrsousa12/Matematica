// Conquistas de contar: lê as contagens, dá as que bateram a meta e guarda o que o histórico não tem (config "feitos").
// Regras em motor/conquistas-contagem.js; textos e metas em motor/conquistas-lista.js.

import * as repo from './progress-repo.js';
import * as hab from './hab-repo.js';
import { carregarCartas } from '../util/extras.js';
import { isoLocal } from '../util/datas.js';
import { cartasDesbloqueadas, contarAcertos } from '../motor/cartas.js';
import { alcancadas, contarConquistas, normalizarFeitos } from '../motor/conquistas-contagem.js';
import { registrosBadges } from '../motor/gamification.js';

const CHAVE = 'feitos';
export const obterFeitos = async () => normalizarFeitos(await repo.obterConfig(CHAVE));

// campo: 'licoes' | 'usados' | 'dias' | 'caderno' | 'labs'. Repetido não conta de novo. Devolve true se era novo.
export async function anotarFeito(campo, id) {
  const f = await obterFeitos();
  if (f[campo].includes(id)) return false;
  await repo.definirConfig(CHAVE, { ...f, [campo]: [...f[campo], id] });
  return true;
}

export async function contagensDasConquistas() {
  const [progresso, dominio, respostas, sessoes, selos, feitos, dificeis, cartas, doBau, calendario] = await Promise.all([
    repo.obterProgresso(), hab.listarDominioHab(), repo.listarRespostas(), repo.listarSessoes(), repo.obterConfig('selos'),
    obterFeitos(), hab.idsDasDificeis(), carregarCartas(), repo.obterConfig('cartas_bau'), hab.obterCalendario()]);
  return contarConquistas({ progresso, dominio, respostas, sessoes, selos, feitos, pausas: calendario?.pausas,
    dificeis: new Set(dificeis),
    cartas: cartasDesbloqueadas(cartas, contarAcertos(respostas), doBau || []).filter((c) => c.ganha).length });
}

// Dá as conquistas que bateram a meta e devolve os ids novos.
export async function conferirConquistas() {
  const ja = new Set((await repo.listarBadges()).filter((b) => b.conquistada).map((b) => b.id));
  const novas = alcancadas(await contagensDasConquistas()).filter((id) => !ja.has(id));
  await repo.salvarBadges(registrosBadges(novas, isoLocal()));
  return novas;
}
