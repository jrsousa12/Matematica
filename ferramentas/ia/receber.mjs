// Recebe a resposta de uma IA: extrai o JSON, completa os campos, confere e separa aceitas de recusadas.
// Funções puras, sem gravar arquivo (a gravação está em receber-lote.mjs). Testes em ia.test.mjs.
import { conferirQuestao } from '../conteudo/regras-questao.mjs';
import { chaveQuestao } from '../conteudo/regras-imagem.mjs';
import { conferirConjunto } from '../conteudo/regras-conjunto.mjs';
import { avaliar, valorAlternativa } from '../calculo/racional.mjs';
import { limparEnunciado } from '../calculo/auto.mjs';
import { lerNumero } from '../../app-matematica-9ano/js/motor/resposta-numerica.js';

// Tira o que a IA costuma colocar fora do JSON (conversa, cerca de código, aspas curvas, vírgula sobrando).
// Devolve { lista, avisos } ou { erro }.
export function extrairLista(texto) {
  const avisos = [];
  let t = String(texto).replace(/^﻿/, '');
  const i = t.indexOf('['), f = t.lastIndexOf(']');
  if (i < 0 || f < i) return { erro: 'não achei uma lista [ ... ] na resposta' };
  if (t.slice(0, i).trim() || t.slice(f + 1).trim()) avisos.push('havia texto antes ou depois do JSON (ignorado)');
  t = t.slice(i, f + 1);
  const tentativas = [t, t.replace(/,(\s*[}\]])/g, '$1'), t.replace(/[“”]/g, '"').replace(/,(\s*[}\]])/g, '$1')];
  for (let k = 0; k < tentativas.length; k++) {
    try {
      const lista = JSON.parse(tentativas[k]);
      if (k) avisos.push(k === 1 ? 'vírgulas sobrando removidas' : 'aspas curvas trocadas por aspas retas');
      return Array.isArray(lista) ? { lista, avisos } : { erro: 'o JSON não é uma lista' };
    } catch (e) { if (k === tentativas.length - 1) return { erro: `JSON inválido (${e.message})` }; }
  }
}

// Próximo número livre de ID de uma habilidade (as novas começam em 051; as de exemplo e as antigas ficam abaixo).
export function proximoNumero(habilidade, ids) {
  const re = new RegExp(`^${habilidade.replace('.', '\\.')}_q(\\d{3})$`);
  return Math.max(50, ...ids.map((id) => Number(re.exec(id)?.[1] ?? 0))) + 1;
}

// A conta que a IA mandou tem de dar a resposta certa. Devolve null (confere), ou um texto (problema ou aviso "sem conta").
export function conferirConta(q, conta) {
  if (['verdadeiro_falso', 'analise_erro', 'ordenar', 'ligar_pares'].includes(q.tipo)) return null;   // sem uma conta só
  if (!conta) return { aviso: 'sem "conta": cálculo não conferido por programa' };
  let v;
  try { v = avaliar(String(conta)); } catch { return { problema: `a "conta" (${conta}) não pôde ser calculada` }; }
  // Valores aceitos da resposta certa. Porcentagem ("75%"): a conta pode dar a fração (3/4) ou o número da porcentagem (75).
  let gabs;
  if (q.tipo === 'numerica' || q.tipo === 'calculo_guiado') { const l = lerNumero(q.tipo === 'numerica' ? q.resposta : q.correta?.at(-1)); gabs = [l && l.valor]; }   // guiado: último passo
  else {
    const alt = limparEnunciado(q.alternativas?.['ABCDE'.indexOf(q.correta)] ?? '');
    gabs = [valorAlternativa(alt)];
    if (/%\s*$/.test(alt)) gabs.push(valorAlternativa(alt.replace(/%\s*$/, '')));
  }
  if (!gabs[0]) return { aviso: 'a resposta certa não é um número simples: cálculo não conferido por programa' };
  const bate = gabs.some((g) => g && String(v.n) === String(g.n) && String(v.d) === String(g.d));
  return bate
    ? null : { problema: `a conta ${conta} não dá a resposta marcada como certa (a conta dá ${v.d === 1n ? v.n : `${v.n}/${v.d}`})` };
}

// itens = lista crua (da IA, do gerador ou do professor). "fontePadrao" vale para o item que não traz "fonte" própria.
// A "conta" fica na questão (o conferir-calculo lê; o publicar retira). Devolve { aceitas[], recusadas[{ pos, q, problemas }], avisos{id:[texto]}, avisosLote[] }.
// Imagens (Fase 6): o "codigo" que a IA põe em cada item sai da questão e vai para "codigos" {id: código}; "problemasPorPos" e "avisosPorPos"
// ({ 1: [texto] }, posição na resposta) trazem o que já se sabe de fora (imagem que falta, código diferente do pedido).
// "posAceitas" diz a posição de cada questão aceita na resposta (liga a imagem à questão).
export function processarLote(itens, { habilidade, lote, data, idsExistentes, enunciadosExistentes, habilidades, fontePadrao, problemasPorPos = {}, avisosPorPos = {} }) {
  const aceitas = [], recusadas = [], avisos = {}, vistos = new Set(enunciadosExistentes), codigos = {}, posAceitas = [];
  let n = proximoNumero(habilidade, idsExistentes);
  itens.forEach((bruto, i) => {
    const { codigo, ...resto } = bruto ?? {};
    const { conta } = resto;
    const q = { id: `${habilidade}_q${String(n).padStart(3, '0')}`, habilidade, ...resto, uso: 'pratica', ativa: true,
      fonte: bruto?.fonte ?? fontePadrao ?? { tipo: 'ia' } };   // questão da IA não leva autoria (sem referência)
    const problemas = [...conferirQuestao(q, { habilidades }), ...(problemasPorPos[i + 1] ?? [])];
    const c = conferirConta(q, conta);
    if (c?.problema) problemas.push(c.problema);
    const chave = chaveQuestao(q);
    if (vistos.has(chave)) problemas.push('enunciado igual ao de outra questão (do banco ou deste lote)');
    if (problemas.length) return recusadas.push({ pos: i + 1, q, problemas, codigo });
    vistos.add(chave); n += 1;
    const dela = [...(c?.aviso && q.fonte.tipo === 'ia' ? [c.aviso] : []), ...(avisosPorPos[i + 1] ?? [])];   // gerador e professor não precisam de conta (o conferir-calculo avisa depois)
    if (dela.length) avisos[q.id] = dela;
    if (codigo) codigos[q.id] = codigo;
    aceitas.push(q); posAceitas.push(i + 1);
  });
  return { aceitas, recusadas, avisos, avisosLote: conferirConjunto(aceitas), codigos, posAceitas };
}
