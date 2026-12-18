// Regras de aprovar um lote (função pura, testada em lote.test.mjs): tira as questões recusadas pelo professor,
// dá IDs definitivos (próximo número livre da habilidade no banco) e confere de novo antes de entrar.
import { conferirQuestao } from '../conteudo/regras-questao.mjs';
import { chaveQuestao } from '../conteudo/regras-imagem.mjs';
import { proximoNumero } from '../ia/receber.mjs';

// "9N1.11_q055" ou só "q055" (ou "055"): acha o ID completo no rascunho.
export function acharIds(textos, rascunho) {
  const achados = [], faltam = [];
  for (const t of textos) {
    const n = /(\d{3})$/.exec(t.trim())?.[1];
    const q = rascunho.find((x) => x.id === t.trim() || (n && x.id.endsWith(`_q${n}`) && !t.includes('_') && !t.includes('.')));
    if (q) achados.push(q.id); else faltam.push(t);
  }
  return { achados, faltam };
}

// Questão com imagem: o arquivo do rascunho tem de existir e o Claude tem de ter conferido a imagem (decisão D do professor).
function problemasDaImagem(q, imagens) {
  if (!q.imagem) return [];
  if (!imagens.ids.has(q.id)) return [`${q.id}: o arquivo da imagem não está no rascunho`];
  const c = imagens.conferencia[q.id];
  if (!c) return [`${q.id}: imagem sem a conferência do Claude`];
  return c.estado === 'ok' ? [] : [`${q.id}: imagem com problema na conferência${c.motivo ? ` (${c.motivo})` : ''}`];
}

// rascunho: questões do lote. idsBanco: IDs já no banco. enunciadosBanco: chaves "enunciado|figura|imagem" do banco.
// imagens: { ids, conferencia } de lerEstadoImagens (só olhado nas questões com imagem).
// Devolve { entram[], mapa[{de, para}], problemas[] } (se houver problema, nada deve ser gravado).
export function prepararAprovacao({ rascunho, idsBanco, enunciadosBanco, menos = [], habilidades, imagens = { ids: new Set(), conferencia: {} } }) {
  const sai = new Set(menos), ids = [...idsBanco], vistos = new Set(enunciadosBanco);
  const entram = [], mapa = [], problemas = [];
  for (const q of rascunho.filter((x) => !sai.has(x.id))) {
    const { lote: _l, ...limpa } = q;
    const novo = { ...limpa, id: `${q.habilidade}_q${String(proximoNumero(q.habilidade, ids)).padStart(3, '0')}` };
    if (q.imagem) novo.imagem = { ...q.imagem, arquivo: `${novo.id}.webp` };
    ids.push(novo.id);
    problemasDaImagem(q, imagens).forEach((p) => problemas.push(p));
    conferirQuestao(novo, { habilidades }).forEach((p) => problemas.push(`${q.id}: ${p}`));
    const chave = chaveQuestao(novo);
    if (vistos.has(chave)) problemas.push(`${q.id}: enunciado já existe no banco`);
    vistos.add(chave);
    entram.push(novo); mapa.push({ de: q.id, para: novo.id });
  }
  return { entram, mapa, problemas };
}
