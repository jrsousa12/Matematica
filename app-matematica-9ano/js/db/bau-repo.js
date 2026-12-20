// Baú (P5d): baús do dia em config "baus_dia" e cartas tiradas do baú em config "cartas_bau" (sem tabela nova).
// Regras em motor/bau.js; aqui só se lê o que falta, sorteia, grava o prêmio (moedas, escudo, carta) e marca aberto.

import { db } from './schema.js';
import * as repo from './progress-repo.js';
import { obterLoja } from './loja-repo.js';
import { obterMissoesHoje } from './missoes-repo.js';
import { bausDoDia, pendentes, podeAbrir, sortearBau, marcarAberto, aplicarPremio } from '../motor/bau.js';
import { contarAcertos, cartasQueFaltam } from '../motor/cartas.js';
import { hoje } from '../util/datas.js';

const CHAVE = 'baus_dia';

export const cartasDoBau = async () => (await repo.obterConfig('cartas_bau')) || [];

// Baús esperando para abrir hoje: ['pequeno', ..., 'grande'].
export async function bausPendentes() {
  const dia = hoje();
  const [m, guardado] = await Promise.all([obterMissoesHoje(), repo.obterConfig(CHAVE)]);
  return pendentes(bausDoDia(guardado, dia), m);
}

// Abre o próximo baú pendente e grava o prêmio numa só gravação. cartas = lista de js/data/cartas.json.
// Devolve o prêmio ({ tipo, moedas, item, trocado }, com a carta inteira em item.carta) ou null se não há baú.
export async function abrirProximoBau(cartas = []) {
  const dia = hoje();
  const m = await obterMissoesHoje();
  const [respostas, perfil] = await Promise.all([repo.listarRespostas(), repo.obterPerfil()]);
  return db.transaction('rw', [db.config, db.progresso, db.eventos], async () => {
    const baus = bausDoDia(await repo.obterConfig(CHAVE), dia);
    const tipo = pendentes(baus, m)[0];
    if (!tipo) return null;
    const { chave } = podeAbrir(baus, tipo, { todasCumpridas: m.todas });
    const [loja, doBau] = await Promise.all([obterLoja(), cartasDoBau()]);
    const faltam = { cartas: cartasQueFaltam(cartas, contarAcertos(respostas), doBau), escudos: loja.protecoes };
    const premio = sortearBau(tipo, { dia, semente: perfil?.ra || '', chave, faltam });
    const r = aplicarPremio(premio, await repo.obterProgresso(), loja);
    await repo.salvarProgresso(r.progresso);
    await repo.definirConfig('loja', r.loja);
    if (r.ganhou) await repo.definirConfig('cartas_bau', [...doBau, r.ganhou.id]);
    await repo.definirConfig(CHAVE, marcarAberto(baus, tipo));
    await repo.registrarEvento('bau_aberto', { tipo, chave, moedas: premio.moedas, item: premio.item?.tipo || null });
    const carta = premio.item?.tipo === 'carta' ? cartas.find((c) => c.id === premio.item.id) : null;
    return carta ? { ...premio, item: { ...premio.item, carta } } : premio;
  });
}
