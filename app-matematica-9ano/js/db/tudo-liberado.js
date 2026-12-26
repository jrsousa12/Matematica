// App de teste: tudo liberado (pedido do professor, 26/12/2026). Na primeira vez de cada aluno, preenche o banco de
// TESTE com o progresso completo (habilidades abertas, medalhas de ouro, selos, conquistas, troféus, acessórios,
// loja, moedas e XP máximos). Depois disso, o que o professor fizer fica como ele deixou. No principal não faz nada.

import { db } from './schema.js';
import * as repo from './progress-repo.js';
import * as hab from './hab-repo.js';
import { TUDO_LIBERADO } from '../util/ambiente.js';
import { codigoLiberacao } from '../motor/liberacao.js';
import { dominioVazio, ULTIMAS, TOTAL_DOMINADA } from '../motor/dominio.js';
import { AREAS_SELOS, NIVEIS_SELOS } from '../motor/selos.js';
import { ACESSORIOS } from '../motor/acessorios.js';
import { ITENS, AVATARES, normalizarLoja } from '../motor/loja.js';
import { BADGES, registrosBadges, nivelPorXp } from '../motor/gamification.js';
import { TROFEUS_BIMESTRE } from '../motor/chefao.js';
import { hoje, isoLocal } from '../util/datas.js';

const MARCA = 'tudo_liberado';
const VERSAO_LIBERACAO = 1; // subir quando houver recompensa nova: o app de teste preenche de novo
export const XP_TESTE = 20000;
export const MOEDAS_TESTE = 9999;

const ouro = (codigo, quando) => ({
  ...dominioVazio(codigo), situacao: 'dominada', medalha: 'ouro', medalha_em: quando, ultima_atualizacao: quando,
  total: TOTAL_DOMINADA, acertos_total: TOTAL_DOMINADA,
  ultimas: Array.from({ length: ULTIMAS }, () => ({ questao_id: 'teste', correta: true, peso: 1 }))
});

const lojaCheia = (antes) => {
  const l = normalizarLoja(antes);
  const maximo = (id) => ITENS.find((i) => i.id === id).maximo;
  return { ...l, dicas: maximo('dica'), protecoes: maximo('protecao'),
    temas: ITENS.filter((i) => i.tipo === 'tema').map((i) => i.id), avatares: AVATARES.map((a) => a.id) };
};

export async function liberarTudo(teste = TUDO_LIBERADO) {
  if (!teste || (await repo.obterConfig(MARCA)) === VERSAO_LIBERACAO) return false;
  const habilidades = await hab.listarHabilidades();
  if (!habilidades.length) return false; // conteúdo ainda não carregou: tenta de novo na próxima tela
  const dia = hoje();
  const quando = isoLocal();

  await hab.salvarCodigos([{ codigo: codigoLiberacao(habilidades.length), em: dia }]);
  await db.dominio_habilidade.bulkPut(habilidades.map((h) => ouro(h.codigo, quando)));
  await repo.definirConfig('selos', Object.fromEntries(AREAS_SELOS.map((a) =>
    [a.id, { perfeitas: NIVEIS_SELOS.at(-1).meta, datas: NIVEIS_SELOS.map(() => dia) }])));
  await repo.salvarBadges(registrosBadges(BADGES.map((b) => b.id), quando));
  await repo.definirConfig('trofeus_bimestre', Object.fromEntries(TROFEUS_BIMESTRE.map((t) => [t.bimestre, dia])));
  await repo.definirConfig('acessorios', ACESSORIOS.map((a) => a.id));
  await repo.definirConfig('loja', lojaCheia(await repo.obterConfig('loja')));

  const p = await repo.obterProgresso();
  const xp = Math.max(p.xp_total || 0, XP_TESTE);
  await repo.salvarProgresso({ ...p, xp_total: xp, nivel: nivelPorXp(xp), moedas: Math.max(p.moedas || 0, MOEDAS_TESTE) });
  await repo.definirConfig(MARCA, VERSAO_LIBERACAO);
  return true;
}
