// Conteúdo 2027 (habilidades) no banco do celular, SEM apagar progresso, e passagem dos dados de 2026.
// Os arquivos vêm de js/data/2027/ (gerados por ferramentas/publicar-conteudo.mjs a partir de conteudo-2027/).
// Recarrega só quando a content_version 2027 muda. Falha aqui não trava o app: as telas de hoje usam os blocos.

import { db } from './schema.js';
import { mapaHabilidades, marcarRespostas, marcarSessoes } from '../motor/migracao-2027.js';

const BASE = 'js/data/2027/';
const CHAVE_VERSAO = 'content_version_2027';

async function lerJson(arquivo) {
  const resp = await fetch(BASE + arquivo, { cache: 'no-cache' });
  if (!resp.ok) throw new Error(`Falha ao carregar ${arquivo}`);
  return resp.json();
}

async function baixar() {
  const indice = await lerJson('indice.json');
  const salvo = await db.meta.get(CHAVE_VERSAO);
  const temHabilidades = (await db.habilidades.toArray()).length > 0;
  if (temHabilidades && salvo?.value === indice.content_version) return false;

  const comConteudo = indice.bimestres.filter((b) => b.questoes + b.licoes > 0);
  const pacotes = await Promise.all(comConteudo.map((b) => lerJson(b.arquivo)));
  await db.transaction('rw', [db.meta, db.habilidades, db.questoes_hab, db.licoes_hab], async () => {
    await db.habilidades.bulkPut(indice.habilidades);
    for (const p of pacotes) {
      await db.questoes_hab.bulkPut(p.questoes);
      await db.licoes_hab.bulkPut(p.licoes);
    }
    await db.meta.put({ key: CHAVE_VERSAO, value: indice.content_version });
  });
  return true;
}

// Marca a habilidade nas respostas e sessões que ainda não têm (as de 2026 e as feitas nas telas antigas).
export async function marcarHabilidades() {
  const questoes = await db.questoes_hab.toArray();
  if (!questoes.length) return 0;
  const mapa = mapaHabilidades(questoes);
  const respostas = marcarRespostas(await db.respostas.toArray(), mapa);
  const sessoes = marcarSessoes(await db.sessoes.toArray(), mapa);
  await db.transaction('rw', [db.respostas, db.sessoes], async () => {
    await db.respostas.bulkPut(respostas);
    await db.sessoes.bulkPut(sessoes);
  });
  return respostas.length;
}

export async function carregarConteudo2027() {
  let atualizado = false;
  try {
    atualizado = await baixar();
  } catch (erro) {
    // Sem rede e sem cache: segue com o que já estiver no banco.
  }
  const marcadas = await marcarHabilidades();
  return { atualizado, marcadas };
}
