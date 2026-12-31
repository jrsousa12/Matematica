// Regras do schema 2.0 (ano por habilidades), níveis 2 e 3 do validador. Formato: materiais/schema-2.0.md.

import { MAX_TEXTO } from '../compartilhado/motor/abertas.js';
import { avisoValido } from '../compartilhado/motor/avisos.js';
import { LETRAS } from '../compartilhado/motor/avaliar.js';
import { ehObjeto, ehNumero, ehTexto, estruturaBasica, valoresBasicos } from './regras-comuns.js';

const LISTAS = ['sessoes', 'respostas', 'dominio_habilidade', 'badges'];
const LISTAS_OPCIONAIS = ['resumo_respostas', 'revisao', 'desafios', 'abertas', 'avisos'];

export const HABILIDADE = /^9[NAGME]\d+\.\d+$/;
export const TIPOS_SESSAO = ['missao', 'desafio', 'treino', 'mini_simulado', 'simulado_codigo', 'diagnostica', 'ferias', 'revisao',
  'chefao', 'desafio_bimestre']; // chefão (V6) e desafio do bimestre (P6d)
export const TIPOS_QUESTAO = ['multipla_escolha', 'numerica', 'verdadeiro_falso',
  'lacuna', 'predicao', 'analise_erro', 'ordenar', 'ligar_pares', 'calculo_guiado']; // os 6 últimos: schema 2.1
export const ORIGENS = ['missao', 'revisao', 'reforco', 'desafio', 'treino', 'simulado', 'diagnostica', 'chefao'];
const SITUACOES = ['reforco', 'pratica', 'dominada'];
const MEDALHAS = [null, 'bronze', 'prata', 'ouro'];
const ETAPAS = [1, 3, 7, 21];

const contagemOk = (acertos, total) => ehNumero(acertos) && ehNumero(total) && acertos >= 0 && acertos <= total;

export function estrutura2(s) {
  const erros = estruturaBasica(s, LISTAS);
  for (const lista of LISTAS_OPCIONAIS) {
    if (s[lista] !== undefined && !Array.isArray(s[lista])) erros.push(`"${lista}" deveria ser uma lista.`);
  }
  for (const bloco of ['liberacao', 'preferencias', 'contas']) {
    if (s[bloco] !== undefined && !ehObjeto(s[bloco])) erros.push(`"${bloco}" deveria ser um objeto.`);
  }
  return erros;
}

// A resposta tem de combinar com o tipo da questão (null só vem de arquivo 1.0 convertido). Ordenar, ligar pares e
// cálculo guiado gravam um texto curto ("a | b | c"), como a numérica.
export function respostaCoerente(tipo, resposta) {
  if (resposta === null) return true;
  if (tipo === 'multipla_escolha') return LETRAS.includes(resposta); // E: só nas de olimpíada
  if (tipo === 'lacuna' || tipo === 'predicao') return LETRAS.slice(0, 4).includes(resposta);
  if (tipo === 'analise_erro') return /^[1-9]$/.test(resposta);
  if (tipo === 'verdadeiro_falso') return resposta === 'V' || resposta === 'F';
  return ehTexto(resposta);
}

function resposta(x) {
  return ehObjeto(x) && ehTexto(x.id) && ehTexto(x.questao_id) && HABILIDADE.test(x.habilidade) &&
    TIPOS_QUESTAO.includes(x.tipo) && ORIGENS.includes(x.origem) && typeof x.correta === 'boolean' &&
    ehTexto(x.respondida_em) && respostaCoerente(x.tipo, x.resposta);
}

function sessao(x) {
  return ehObjeto(x) && ehTexto(x.id) && ehTexto(x.data) && TIPOS_SESSAO.includes(x.tipo) && contagemOk(x.acertos, x.total);
}

function dominio(x) {
  return ehObjeto(x) && HABILIDADE.test(x.habilidade) && contagemOk(x.acertos_total, x.total) &&
    SITUACOES.includes(x.situacao) && MEDALHAS.includes(x.medalha ?? null) &&
    Array.isArray(x.ultimas) && x.ultimas.length <= 10;
}

function resumo(x) {
  return ehObjeto(x) && ehTexto(x.questao_id) && HABILIDADE.test(x.habilidade) && contagemOk(x.acertos, x.vezes) && ehObjeto(x.escolhas);
}

function itemRevisao(x) {
  return ehObjeto(x) && ['questao', 'habilidade'].includes(x.tipo_item) && ehTexto(x.item) &&
    ETAPAS.includes(x.etapa) && ehTexto(x.proxima);
}

// Desafio do bimestre (P6c, opcional): até 3 tentativas, cada uma com acertos e total coerentes.
function desafio(x) {
  return ehObjeto(x) && /^D-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(String(x.codigo)) && [1, 2, 3, 4].includes(x.bimestre) &&
    Array.isArray(x.tentativas) && x.tentativas.length <= 3 &&
    x.tentativas.every((t) => ehObjeto(t) && contagemOk(t.acertos, t.total) && t.total > 0 && ehTexto(t.dia));
}

// Atividade aberta (F10.4, opcional): o texto que o aluno enviou.
function aberta(x) {
  return ehObjeto(x) && /^9[NAGME]\d+\.\d+_a\d{2}$/.test(x.atividade) && ehTexto(x.texto) && x.texto.length <= MAX_TEXTO &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(x.enviada_em) && Date.parse(x.enviada_em) > 0;
}

const CONFERENCIAS = [
  ['sessoes', sessao, 'Sessão', 'id, data, tipo, acertos e total'],
  ['respostas', resposta, 'Resposta', 'id, questão, habilidade, tipo, origem, resposta, correta e data'],
  ['dominio_habilidade', dominio, 'Domínio', 'habilidade, acertos, total, situação, medalha e últimas'],
  ['resumo_respostas', resumo, 'Resumo', 'questão, habilidade, vezes, acertos e escolhas'],
  ['revisao', itemRevisao, 'Item de revisão', 'tipo, item, etapa e data'],
  ['desafios', desafio, 'Desafio', 'código D-, bimestre e até 3 tentativas com acertos, total e dia'],
  ['abertas', aberta, 'Atividade aberta', 'atividade, texto de até 1.000 letras e data'],
  ['avisos', avisoValido, 'Aviso de erro', 'questão, motivo e data']
];

export function valores2(s) {
  const erros = valoresBasicos(s);
  if (s.progresso.habilidade_atual != null && !HABILIDADE.test(s.progresso.habilidade_atual)) {
    erros.push(`progresso.habilidade_atual não é um código da matriz (veio ${JSON.stringify(s.progresso.habilidade_atual)}).`);
  }
  for (const [lista, ok, nome, campos] of CONFERENCIAS) {
    (s[lista] || []).forEach((x, i) => {
      if (!ok(x)) erros.push(`${nome} ${i + 1} com campos inválidos (${campos}).`);
    });
  }
  return erros;
}
