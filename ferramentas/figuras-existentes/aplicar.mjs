// Põe figura (molde) em questões que já estão no banco, sem mexer em ID, gabarito, alternativas nem explicações.
// Só enunciado e figura mudam (o ID, as alternativas, o gabarito e as explicações vêm da própria questão). Função pura: recebe as questões e a lista de ajustes { id, enunciado, figura } e devolve as questões novas e os problemas.
// Quem decide o texto e a figura de cada questão são as regras de cada habilidade (regras/<habilidade>.mjs). Testes em figuras-existentes.test.mjs.
import { validar as validarFigura } from '../../app-matematica-9ano/js/figuras/figuras.js';
import { conferirQuestao } from '../conteudo/regras-questao.mjs';

export function aplicarAjustes(questoes, ajustes, habilidades) {
  const novas = [], problemas = [], vistos = new Set();
  for (const a of ajustes) {
    const q = questoes.find((x) => x.id === a.id);
    if (!q) { problemas.push(`${a.id}: a questão não existe`); continue; }
    if (vistos.has(a.id)) { problemas.push(`${a.id}: ajuste repetido`); continue; }
    vistos.add(a.id);
    if (!q.ativa) { problemas.push(`${a.id}: a questão está desativada`); continue; }
    if (q.figura || q.imagem) { problemas.push(`${a.id}: a questão já tem figura ou imagem`); continue; }
    if (!a.enunciado || a.enunciado === q.enunciado) { problemas.push(`${a.id}: o enunciado precisa mudar (os dados passam para a figura)`); continue; }
    const erros = validarFigura(a.figura);
    if (erros.length) { problemas.push(`${a.id}: figura: ${erros.join('; ')}`); continue; }
    const nova = { ...q, enunciado: a.enunciado, figura: a.figura, contextualizada: a.contextualizada ?? q.contextualizada };
    const conf = conferirQuestao(nova, { habilidades });
    if (conf.length) { problemas.push(`${a.id}: ${conf.join('; ')}`); continue; }
    novas.push(nova);
  }
  return { novas, problemas };
}

// Aprovação: troca, no banco, as questões do rascunho pelo mesmo ID. Devolve { banco, trocadas, problemas }; "menos" = IDs que o professor não aprovou.
export function trocarNoBanco(banco, rascunho, menos = []) {
  const sai = new Set(menos), trocadas = [], problemas = [];
  const ids = new Set(banco.map((q) => q.id));
  const resultado = banco.map((q) => {
    const nova = rascunho.find((r) => r.id === q.id && !sai.has(r.id));
    if (!nova) return q;
    if (q.figura || q.imagem) { problemas.push(`${q.id}: já tem figura no banco`); return q; }
    trocadas.push(q.id); return nova;
  });
  rascunho.filter((r) => !sai.has(r.id) && !ids.has(r.id)).forEach((r) => problemas.push(`${r.id}: não está no banco desta habilidade`));
  return { banco: resultado, trocadas, problemas };
}
