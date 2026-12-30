// Regras de uma questão do formato 2027 (tipos: multipla_escolha, numerica, verdadeiro_falso e os novos da Etapa 6 em
// regras-tipos-novos.mjs; figura ou imagem opcional em qualquer um).
// conferirQuestao(q, ctx) devolve a lista de problemas (vazia = questão em ordem). ctx = { habilidades: Set de códigos válidos }.
// O esquema completo está em REFERENCIA.md, seção "Formato do conteúdo 2027".
import { validar as validarFigura } from '../../app-matematica-9ano/js/figuras/figuras.js';
import { lerNumero, conferirNumerica, FORMAS } from '../../app-matematica-9ano/js/motor/resposta-numerica.js';
import { TIPOS_NOVOS, CAMPOS_NOVOS, problemasTipoNovo } from './regras-tipos-novos.mjs';
import { problemasImagem } from './regras-imagem.mjs';
import { problemasDaResolucao } from './regras-resolucao.mjs';

export const TIPOS = ['multipla_escolha', 'numerica', 'verdadeiro_falso', ...TIPOS_NOVOS];
export const DIFICULDADES = ['facil', 'media', 'dificil'];
export const FONTES = ['autoral', 'variacao', 'publica', 'ia'];
export const LETRAS = ['A', 'B', 'C', 'D', 'E'];
// Questão de olimpíada leva "prova" e 5 alternativas; as outras, sempre 4, como no SAEB (B1, 30/12/2026).
export const PROVAS = ['obmep', 'olitef'];
export const quantasAlternativas = (q) => (q.tipo === 'multipla_escolha' && PROVAS.includes(q.prova) ? 5 : 4);
const USOS = ['pratica', 'diagnostica'];
const TAGS = ['span', 'strong', 'b', 'em', 'i', 'sup', 'sub'];
const RE_ID = /^(b\d{2}_q\d{2}|9[NAGME][12]\.\d+_q\d{3})$/;
const COMUNS = ['id', 'habilidade', 'tipo', 'dificuldade', 'contextualizada', 'fonte', 'uso', 'ativa', 'enunciado', 'figura', 'imagem',
  'explicacao_acerto', 'explicacao_erro', 'conta', 'resolucao', 'prova', 'arquivo', 'habilidadeDoArquivo'];
const DO_TIPO = {
  multipla_escolha: ['alternativas', 'correta', 'explicacao_alternativas'],
  numerica: ['resposta', 'forma', 'erros_previstos'],
  verdadeiro_falso: ['correta'],
  ...CAMPOS_NOVOS,
};

const texto = (v) => typeof v === 'string' && v.trim() !== '';
const conta = (t, re) => (t.match(re) || []).length;

// Só a parte que depende do tipo (usada também pelo exercício guiado das lições).
export function problemasDoTipo(q) {
  const p = [];
  if (TIPOS_NOVOS.includes(q.tipo)) return problemasTipoNovo(q, (x) => problemasDoTipo({ ...x, tipo: 'multipla_escolha' }));
  if (q.tipo === 'multipla_escolha') {
    const alts = q.alternativas, n = quantasAlternativas(q), letras = LETRAS.slice(0, n);
    if (!Array.isArray(alts) || alts.length !== n || !alts.every(texto)) return [`precisa de ${n} alternativas com texto${n === 5 ? ' (questão de olimpíada)' : ''}`];
    if (new Set(alts.map((a) => a.trim())).size < n) p.push('alternativas repetidas');
    if (!letras.includes(q.correta)) p.push(`"correta" precisa ser ${letras.slice(0, -1).join(', ')} ou ${letras.at(-1)} (veio ${JSON.stringify(q.correta)})`);
    const motivos = q.explicacao_alternativas ?? {};
    letras.filter((l) => l !== q.correta).forEach((l) => { if (!texto(motivos[l])) p.push(`alternativa ${l} sem motivo do erro`); });
    if (motivos[q.correta]) p.push('a alternativa correta não deve ter motivo de erro');
  } else if (q.tipo === 'numerica') {
    const gab = lerNumero(q.resposta);
    if (typeof q.resposta !== 'string' || !gab) return [`"resposta" precisa ser um número que o app consiga ler (ex.: "-3/4", "0,5"); veio ${JSON.stringify(q.resposta)}`];
    if (q.forma !== undefined && !FORMAS.includes(q.forma)) p.push(`"forma" precisa ser ${FORMAS.join(' ou ')}`);
    else if (!conferirNumerica(q.resposta, q).certa) p.push('a própria "resposta" não está na forma pedida');
    const erros = q.erros_previstos ?? [];
    if (!Array.isArray(erros)) return [...p, '"erros_previstos" precisa ser uma lista'];
    erros.forEach((e, i) => {
      const v = lerNumero(e?.resposta);
      if (!v) p.push(`erro previsto ${i + 1}: "resposta" ilegível`);
      else if (v.valor.n === gab.valor.n && v.valor.d === gab.valor.d) p.push(`erro previsto ${i + 1}: tem o mesmo valor da resposta certa`);
      if (!texto(e?.motivo)) p.push(`erro previsto ${i + 1}: sem "motivo"`);
    });
  } else if (q.tipo === 'verdadeiro_falso') {
    if (typeof q.correta !== 'boolean') p.push('"correta" precisa ser true ou false');
  } else {
    p.push(`"tipo" precisa ser ${TIPOS.join(', ')} (veio ${JSON.stringify(q.tipo)})`);
  }
  return p;
}

export function conferirQuestao(q, ctx) {
  const p = [];
  if (!RE_ID.test(q.id ?? '')) p.push('ID fora do padrão (antigas: b06_q01; novas: 9N1.5_q051)');
  if (!ctx.habilidades.has(q.habilidade)) p.push(`habilidade "${q.habilidade}" não está na matriz nem no indice.json`);
  if (q.habilidadeDoArquivo && q.habilidade !== q.habilidadeDoArquivo) p.push(`está no arquivo ${q.arquivo}, mas a habilidade é ${q.habilidade}`);
  if (!DIFICULDADES.includes(q.dificuldade)) p.push(`"dificuldade" precisa ser ${DIFICULDADES.join(', ')}`);
  ['contextualizada', 'ativa'].forEach((c) => { if (typeof q[c] !== 'boolean') p.push(`"${c}" precisa ser true ou false`); });
  if (!USOS.includes(q.uso)) p.push(`"uso" precisa ser ${USOS.join(' ou ')}`);
  if (!FONTES.includes(q.fonte?.tipo)) p.push(`"fonte.tipo" precisa ser ${FONTES.join(', ')}`);
  else if (['variacao', 'publica'].includes(q.fonte.tipo) && !texto(q.fonte.referencia)) p.push(`fonte "${q.fonte.tipo}" precisa de "referencia" (modelo ou prova de origem)`);
  ['enunciado', 'explicacao_acerto', 'explicacao_erro'].forEach((c) => { if (!texto(q[c])) p.push(`sem "${c}"`); });
  if (q.figura !== undefined) validarFigura(q.figura).forEach((e) => p.push(`figura: ${e}`));
  p.push(...problemasImagem(q));
  if (q.prova !== undefined && !PROVAS.includes(q.prova)) p.push(`"prova" precisa ser ${PROVAS.join(' ou ')} (veio ${JSON.stringify(q.prova)})`);
  p.push(...problemasDoTipo(q));
  p.push(...problemasDaResolucao(q));
  if (q.conta !== undefined && !texto(q.conta)) p.push('"conta" precisa ser um texto com a conta (ex.: "3/4 + 1/2")');
  const aceitos = [...COMUNS, ...(DO_TIPO[q.tipo] ?? [])];
  const estranhos = Object.keys(q).filter((k) => !aceitos.includes(k));
  if (estranhos.length) p.push(`campo(s) que não existem no tipo ${q.tipo}: ${estranhos.join(', ')}`);
  const json = JSON.stringify(q);
  TAGS.forEach((t) => { if (conta(json, new RegExp(`<${t}[ >]`, 'g')) !== conta(json, new RegExp(`</${t}>`, 'g'))) p.push(`tag <${t}> desbalanceada`); });
  return p;
}
