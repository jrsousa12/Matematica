// Conferência por conta de UMA questão (usada pelo conferir-calculo.mjs, no conteúdo antigo e no formato 2027).
// conferirPorConta(q, ctx): ctx = { cont, falha(q, msg), detalhe }. cont = { auto, manual, lida, pendente[], repetidas[], vf }.
// Múltipla escolha: a conta tem de cair na letra marcada como correta (e só nela).
// Numérica (2027): a conta tem de dar o valor de "resposta". Verdadeiro ou falso: não há conta, só é contado.
import { avaliar, valorAlternativa, ultimoNumero } from './racional.mjs';
import { resolverDireto, limparEnunciado } from './auto.mjs';
import { quantasAlternativas } from '../conteudo/regras-questao.mjs';
import { SOLUCOES as ANTIGAS, LIDAS as LIDAS_ANTIGAS } from './solucoes.mjs';
import { SOLUCOES_2027, LIDAS_2027 } from './solucoes-2027.mjs';
import { SOLUCOES_COMPACTAS, LIDAS_COMPACTAS } from './solucoes-compactas.mjs';

const SOLUCOES = { ...ANTIGAS, ...SOLUCOES_2027, ...SOLUCOES_COMPACTAS };
const LIDAS = { ...LIDAS_ANTIGAS, ...LIDAS_2027, ...LIDAS_COMPACTAS };

// Alternativa do tipo "50 - 3 x 12 = R$ 14": a conta da esquerda tem de dar o valor da direita.
function consistente(texto) {
  const m = texto.match(/^(.*?)=\s*(?:R\$\s*)?(-?[−\d.,]+)\s*$/);
  if (!m) return true;
  try { return avaliar(m[1]).igual(avaliar(m[2])); } catch { return true; }
}
const mdc = (a, b) => (b ? mdc(b, a % b) : a);
function irredutivel(texto) {
  const m = texto.match(/(\d+)\/(\d+)/);
  return !m || mdc(Number(m[1]), Number(m[2])) === 1;
}

// Resolve o enunciado: automático, senão a solução escrita em solucoes.mjs. Devolve { origem, r } ou { erro } ou null.
function resolver(q) {
  if (q.conta) {   // conta guardada na própria questão (gerada por variação ou enviada pela IA): vale primeiro
    try { return { origem: 'manual', r: { expr: q.conta, valor: avaliar(q.conta) } }; }
    catch (e) { return { erro: `"conta" da questão inválida (${e.message})` }; }
  }
  const r = SOLUCOES[q.id] ? null : resolverDireto(q.enunciado);   // solução escrita à mão vale antes do automático
  if (r) return { origem: 'auto', r };
  if (!SOLUCOES[q.id]) return null;
  const sol = typeof SOLUCOES[q.id] === 'string' ? { expr: SOLUCOES[q.id] } : SOLUCOES[q.id];
  try { return { origem: 'manual', r: { ...sol, valor: avaliar(sol.expr) } }; }
  catch (e) { return { erro: `solucao escrita invalida (${e.message})` }; }
}

// Decomposição em fatores primos: cada fator (2, 3^2, ...) tem base primo; "2 × 9" não é decomposição.
function fatoresPrimos(texto) {
  const partes = texto.split(/[×*]/).map((x) => x.trim());
  return partes.every((x) => {
    const m = x.match(/^(\d+)(?:\^(\d+))?$/);
    if (!m) return false;
    const n = Number(m[1]);
    if (n < 2) return false;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
    return true;
  });
}

function valorDeExpressao(texto) {
  try { return avaliar(texto); } catch { return null; }
}

function conferirMultipla(q, { cont, falha, detalhe }) {
  // Alternativa com expressão (2 × 3^2) vale o resultado da conta; frase com '=' continua sem valor.
  const valores = q.alternativas.map((a) => valorAlternativa(limparEnunciado(a)) ?? valorDeExpressao(limparEnunciado(a)));
  const certa = 'ABCDE'.indexOf(q.correta);
  // Estrutura: 4 alternativas (5 nas de olimpíada), letra valida, sem alternativas repetidas.
  const n = quantasAlternativas(q);
  if (q.alternativas.length !== n || certa < 0) return falha(q, 'alternativas/letra invalidas');
  const textos = q.alternativas.map((a) => limparEnunciado(a));
  if (new Set(textos).size < n) falha(q, 'alternativas repetidas');
  const nums = valores.filter(Boolean).map(String);
  if (nums.length === n && new Set(nums).size < n) cont.repetidas.push(q.id);

  if (LIDAS[q.id] && !q.conta) {   // leitura à mão (resposta em palavra, raiz): vale antes do automático
    cont.lida++;
    if (LIDAS[q.id] !== q.correta) falha(q, `[leitura] resolvi pelo enunciado e achei a letra ${LIDAS[q.id]}, mas o gabarito diz ${q.correta}`);
    return;
  }
  const res = resolver(q);
  if (res?.erro) return falha(q, res.erro);
  if (!res) return void cont.pendente.push(q.id);
  // Porcentagem: a conta pode dar o número da porcentagem (75 para "75%") ou a fração (3/4).
  const porcento = textos.map((t) => (/%\s*$/.test(t) ? valorAlternativa(t.replace(/%\s*$/, '')) : null));
  const { origem, r } = res;
  cont[origem]++;
  let vals = valores;
  if (r.texto !== undefined) vals = textos.map(ultimoNumero);          // resposta em frase: vale o ultimo numero
  if (r.avaliarAlt) vals = textos.map((t) => { try { return avaliar(t); } catch { return null; } }); // a propria alternativa e uma conta
  const bate = (v, i) => (v && v.igual(r.valor)) || (porcento[i] && porcento[i].igual(r.valor));
  const achadas = vals.map((v, i) => (bate(v, i) && (!r.texto || textos[i].includes(r.texto)) ? i : -1)).filter((i) => i >= 0);
  // "Forma irredutível": as alternativas equivalentes ainda simplificáveis são distratores legítimos; só a certa pode ser irredutível.
  const forma = r.irredutivel || /irredut/i.test(q.enunciado) ? irredutivel : /fatores primos\?\s*$/i.test(q.enunciado) ? fatoresPrimos : null;
  if (!achadas.length) falha(q, `[${origem}] ${r.expr} = ${r.valor} nao esta nas alternativas`);
  else if (!achadas.includes(certa)) falha(q, `[${origem}] ${r.expr} = ${r.valor} esta na letra ${'ABCDE'[achadas[0]]}, mas o gabarito diz ${q.correta}`);
  else if (forma && !forma(textos[certa])) falha(q, `a resposta certa "${textos[certa]}" nao esta na forma pedida`);
  else if (achadas.length > 1 && !(forma && achadas.filter((i) => forma(textos[i])).length === 1)) falha(q, `[${origem}] ${r.expr} = ${r.valor} vale para as letras ${achadas.map((i) => 'ABCDE'[i]).join(' e ')} (duas respostas certas)`);
  else if (!consistente(textos[certa])) falha(q, `a alternativa certa "${textos[certa]}" tem conta e resultado diferentes`);
  else if (detalhe) console.log(`ok    ${q.id} [${origem}] ${r.expr} = ${r.valor}`);
}

function conferirNumerica(q, { cont, falha, detalhe }) {
  const res = resolver(q);
  if (res?.erro) return falha(q, res.erro);
  if (!res) return void cont.pendente.push(q.id);
  const { origem, r } = res;
  cont[origem]++;
  let gab;
  try { gab = avaliar(String(q.resposta).replace(/^(-?\d+)\.(\d+)$/, '$1,$2')); } catch { return falha(q, `"resposta" ${JSON.stringify(q.resposta)} nao e um numero`); }
  if (!gab.igual(r.valor)) falha(q, `[${origem}] ${r.expr} = ${r.valor}, mas a "resposta" diz ${q.resposta}`);
  else if (detalhe) console.log(`ok    ${q.id} [${origem}] ${r.expr} = ${r.valor}`);
}

// Tipos novos (Etapa 6): lacuna e predição como a múltipla escolha; cálculo guiado pela resposta do último passo;
// análise do erro, ordenar e ligar pares não têm uma conta só (conferir pela explicação, como o V/F).
export function conferirPorConta(q, ctx) {
  if (q.tipo === 'numerica') return conferirNumerica(q, ctx);
  if (q.tipo === 'calculo_guiado') return conferirNumerica({ ...q, resposta: q.correta?.at(-1) }, ctx);
  if (q.tipo === 'verdadeiro_falso') return void ctx.cont.vf++;
  if (['analise_erro', 'ordenar', 'ligar_pares'].includes(q.tipo)) return void (ctx.cont.semConta = (ctx.cont.semConta ?? 0) + 1);
  return conferirMultipla(q, ctx);
}
