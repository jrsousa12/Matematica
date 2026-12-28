// Atividades abertas (F10.4) no banco do aluno: config "abertas" (rascunho e envios) e "abertas_correcoes" (o que o
// professor devolveu). Sem tabela nova. Regras em motor/abertas.js.
import { db } from './schema.js';
import * as repo from './progress-repo.js';
import { carregarAbertas } from '../util/extras.js';
import { MOEDAS_POR_ENVIO, comRascunhos, correcaoValida, listaDeEnvios, podeEnviar, situacaoAberta } from '../motor/abertas.js';
import { isoLocal } from '../util/datas.js';

const CHAVE = 'abertas';
const CORRECOES = 'abertas_correcoes';
const lerTudo = async () => (await repo.obterConfig(CHAVE)) || {};
const lerCorrecoes = async () => (await repo.obterConfig(CORRECOES)) || {};

export const obterEnvios = async () => listaDeEnvios(await lerTudo());

// Uma transação por mudança: letra digitada rápido, ou estudo que chega da nuvem no meio, não apaga nada.
const mudar = (id, tarefa) => db.transaction('rw', [db.config, db.progresso], async () => {
  const [todas, correcoes] = await Promise.all([lerTudo(), lerCorrecoes()]);
  const registro = todas[id] ?? { rascunho: '', envios: [] };
  const novo = await tarefa(registro, situacaoAberta(registro, correcoes[id]));
  if (novo) await repo.definirConfig(CHAVE, { ...todas, [id]: novo });
  return Boolean(novo);
});

// [{ ...atividade, situacao }] de uma habilidade.
export async function abertasDaHabilidade(codigo) {
  const [atividades, todas, correcoes] = await Promise.all([carregarAbertas(), lerTudo(), lerCorrecoes()]);
  return atividades.filter((a) => a.habilidade === codigo).map((a) => ({ ...a, situacao: situacaoAberta(todas[a.id], correcoes[a.id]) }));
}

export const guardarRascunho = (id, rascunho) => mudar(id, (r, s) => (s.fase === 'escrever' ? { ...r, rascunho } : null));
// "Melhorar a resposta": volta a escrever a partir do que foi enviado.
export const comecarDeNovo = (id) => mudar(id, (r, s) => (s.podeMelhorar ? { ...r, rascunho: s.texto, reescrevendo: true } : null));

// { ok, moedas }: 5 no primeiro envio da atividade, 0 no segundo.
export async function enviarAberta(id, texto) {
  let moedas = 0;
  const ok = await mudar(id, async (r, s) => {
    if (s.fase !== 'escrever' || !podeEnviar(texto)) return null;
    if (!r.envios.length) {
      const p = await repo.obterProgresso();
      moedas = MOEDAS_POR_ENVIO;
      await repo.salvarProgresso({ ...p, moedas: (p.moedas || 0) + moedas });
    }
    return { rascunho: '', envios: [...r.envios, { texto: texto.trim(), enviada_em: isoLocal() }] };
  });
  if (ok) await repo.registrarEvento('aberta_enviada', { atividade: id });
  return { ok, moedas };
}

// Estudo que chegou do outro celular: os envios mudam, o que está sendo escrito aqui fica.
export const gravarEnvios = async (envios) => repo.definirConfig(CHAVE, comRascunhos(envios, await lerTudo()));

// lista: documentos da nuvem ({ id, marca, comentario, resposta_em }). Devolve os ids guardados.
export async function guardarCorrecoes(lista) {
  const boas = lista.filter(correcaoValida);
  const novas = Object.fromEntries(boas.map(({ id, marca, comentario, resposta_em }) => [id, { marca, comentario, resposta_em }]));
  await db.transaction('rw', [db.config], async () => repo.definirConfig(CORRECOES, { ...await lerCorrecoes(), ...novas }));
  return boas.map((c) => c.id);
}
