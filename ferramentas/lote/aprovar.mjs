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

// rascunho: questões do lote. idsBanco: IDs já no banco. enunciadosBanco: chaves "enunciado|figura" do banco.
// Devolve { entram[], mapa[{de, para}], problemas[] } (se houver problema, nada deve ser gravado).
export function prepararAprovacao({ rascunho, idsBanco, enunciadosBanco, menos = [], habilidades }) {
  const sai = new Set(menos), ids = [...idsBanco], vistos = new Set(enunciadosBanco);
  const entram = [], mapa = [], problemas = [];
  for (const q of rascunho.filter((x) => !sai.has(x.id))) {
    const { lote: _l, ...limpa } = q;
    const novo = { ...limpa, id: `${q.habilidade}_q${String(proximoNumero(q.habilidade, ids)).padStart(3, '0')}` };
    ids.push(novo.id);
    conferirQuestao(novo, { habilidades }).forEach((p) => problemas.push(`${q.id}: ${p}`));
    const chave = chaveQuestao(novo);
    if (vistos.has(chave)) problemas.push(`${q.id}: enunciado já existe no banco`);
    vistos.add(chave);
    entram.push(novo); mapa.push({ de: q.id, para: novo.id });
  }
  return { entram, mapa, problemas };
}
