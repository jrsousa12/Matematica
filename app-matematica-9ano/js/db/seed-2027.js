// Conteúdo 2027 (habilidades) no banco do celular, SEM apagar progresso, e passagem dos dados de 2026.
// Os arquivos vêm de js/data/2027/ (gerados por ferramentas/publicar-conteudo.mjs a partir de conteudo-2027/).
// Recarrega só quando a marca do conteúdo muda (o publicar-conteudo calcula pelo texto; não depende de subir versão à mão). Falha aqui não trava o app: as telas de hoje usam os blocos.

import { db } from './schema.js';
import * as hab from './hab-repo.js';
import { mapaHabilidades, marcarRespostas, marcarSessoes } from '../motor/migracao-2027.js';
import { dominioDeRespostas } from '../motor/dominio.js';
import { novoErro } from '../motor/revisao.js';

const PREVIA = typeof location !== 'undefined' && new URLSearchParams(location.search).get('previa') === '1';
const BASE = PREVIA ? '../conteudo-2027/rascunho/' : 'js/data/2027/';
const CHAVE_VERSAO = 'content_version_2027';
const CHAVE_MARCA = 'marca_conteudo_2027';

async function lerJson(arquivo) {
  const resp = await fetch(BASE + arquivo, { cache: 'no-cache' });
  if (!resp.ok) throw new Error(`Falha ao carregar ${arquivo}`);
  return resp.json();
}

async function baixar(aoAvancar) {
  const indice = await lerJson('indice.json');
  const salvo = await db.meta.get(CHAVE_MARCA);
  const temHabilidades = (await db.habilidades.toArray()).length > 0;
  if (!PREVIA && temHabilidades && indice.marca && salvo?.value === indice.marca) return false;

  const comConteudo = indice.bimestres.filter((b) => b.questoes + b.licoes > 0);
  let chegaram = 0;
  const pacotes = await Promise.all(comConteudo.map(async (b) => {
    const pacote = await lerJson(b.arquivo);
    aoAvancar(++chegaram / comConteudo.length);
    return pacote;
  }));
  // Logo depois de publicar, a internet pode entregar o índice novo com um bimestre velho: guarda, mas tenta de novo na próxima abertura.
  const completo = pacotes.every((p, i) => p.marca === comConteudo[i].marca);
  await db.transaction('rw', [db.meta, db.habilidades, db.questoes_hab, db.licoes_hab], async () => {
    await db.habilidades.bulkPut(indice.habilidades);
    for (const p of pacotes) {
      await db.questoes_hab.bulkPut(p.questoes);
      await db.licoes_hab.bulkPut(p.licoes);
    }
    await db.meta.put({ key: CHAVE_VERSAO, value: indice.content_version });
    if (completo) await db.meta.put({ key: CHAVE_MARCA, value: indice.marca });
  });
  hab.esquecerQuestoes();
  return true;
}

// Marca a habilidade nas respostas e sessões que ainda não têm (as de 2026 e as feitas nas telas antigas).
export async function marcarHabilidades() {
  const semMarca = (await db.respostas.toArray()).filter((r) => !r.habilidade);
  const sessoesSemMarca = (await db.sessoes.toArray()).filter((s) => !Array.isArray(s.habilidades));
  if (!semMarca.length && !sessoesSemMarca.length) return 0; // o dia a dia: nada a marcar
  const questoes = await hab.listarQuestoesHab();
  if (!questoes.length) return 0;
  const mapa = mapaHabilidades(questoes);
  const respostas = marcarRespostas(semMarca, mapa);
  const sessoes = marcarSessoes(sessoesSemMarca, mapa);
  await db.transaction('rw', [db.respostas, db.sessoes], async () => {
    await db.respostas.bulkPut(respostas);
    await db.sessoes.bulkPut(sessoes);
  });
  return respostas.length;
}

// Calendário de liberação (js/data/calendario.json): baixa quando há rede; sem rede, vale o último guardado.
async function baixarCalendario() {
  try {
    await hab.salvarCalendario(await lerJson('../calendario.json'));
    return true;
  } catch (erro) {
    return false;
  }
}

// Celular que já tinha respostas de 2026: monta o domínio por habilidade e a fila de revisão uma única vez.
export async function migrarProgressoAntigo() {
  if (await db.config.get('migracao_habilidades')) return false;
  const questoes = await db.questoes_hab.toArray();
  if (!questoes.length) return false;
  const respostas = await db.respostas.toArray();
  const tipos = new Map(questoes.map((q) => [q.id, q.tipo]));
  const mapa = mapaHabilidades(questoes);
  const dominio = dominioDeRespostas(await marcarRespostasLista(respostas, mapa), (id) => tipos.get(id) || 'multipla_escolha');
  const antiga = await db.fila_revisao.toArray();
  const fila = antiga.filter((f) => mapa.questao.has(f.questao_id)).map((f) => ({
    ...novoErro(f.questao_id, mapa.questao.get(f.questao_id), f.proxima_revisao), proxima: f.proxima_revisao, tentativas: f.tentativas || 0
  }));
  await db.transaction('rw', [db.dominio_habilidade, db.revisao_hab, db.config], async () => {
    if (!(await db.dominio_habilidade.count())) await db.dominio_habilidade.bulkPut(dominio);
    if (!(await db.revisao_hab.count())) await db.revisao_hab.bulkPut(fila);
    await db.config.put({ key: 'migracao_habilidades', value: true });
  });
  return true;
}

const marcarRespostasLista = async (respostas, mapa) => {
  const novas = new Map(marcarRespostas(respostas, mapa).map((r) => [r.id, r]));
  return respostas.map((r) => novas.get(r.id) || r);
};

export async function carregarConteudo2027(aoAvancar = () => {}) {
  let atualizado = false;
  try {
    atualizado = await baixar(aoAvancar);
  } catch (erro) {
    // Sem rede e sem cache: segue com o que já estiver no banco.
  }
  await baixarCalendario();
  const marcadas = await marcarHabilidades();
  await migrarProgressoAntigo();
  return { atualizado, marcadas };
}
