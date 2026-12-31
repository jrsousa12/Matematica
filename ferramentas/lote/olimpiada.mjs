// Lotes de olimpíada recebidos do Gemini: lê o pedido, o arquivo que chegou e confere. Usado por receber-olimpiada.mjs.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lerItem, listarZip } from '../zip/leitor-zip.mjs';
import { problemasDaQuestao } from '../conteudo/regras-olimpiadas.mjs';
import { textoSimples } from '../conteudo/regras-texto.mjs';
import { conferirConta } from '../calculo/olimpiadas.mjs';
import { PROVAS, SO_TREINO } from '../../app-matematica-9ano/js/motor/olimpiadas.js';

const LETRAS = 'ABCDE';
const FOLGA_DA_CERTA = 12; // a alternativa certa não pode passar a maior das erradas em mais que isto (letras)

export const caminhoDoPedido = (raiz, n) => join(raiz, 'materiais', 'pedidos-gemini', `olitef-lote-${n}.md`);
// Tabela do pedido: | `id` | assunto | parte | dificuldade | correta | figura (sim/não) |
export function linhasDoPedido(texto) {
  const linhas = [...texto.matchAll(/^\| `(olitef_q\d+)` \| .*? \| (\w+) \| (\w+) \| ([A-E]) \| (sim|não) \|/gm)];
  return new Map(linhas.map(([, id, parte, dificuldade, correta, figura]) => [id, { parte, dificuldade, correta, figura: figura === 'sim' }]));
}

// .json direto ou um .zip com um único .json dentro
export function lerRecebido(caminho) {
  const buf = readFileSync(caminho);
  if (!caminho.toLowerCase().endsWith('.zip')) return lista(buf);
  const itens = listarZip(buf).filter((i) => !i.pasta && i.nome.endsWith('.json'));
  if (itens.length !== 1) throw new Error(`o zip precisa ter um arquivo .json (tem ${itens.length})`);
  return lista(lerItem(buf, itens[0]));
}
function lista(buf) {
  const l = JSON.parse(String(buf));
  if (!Array.isArray(l) || !l.every((q) => q && typeof q === 'object')) throw new Error('o arquivo precisa ser uma lista de questões');
  return l;
}

const igualar = (t) => textoSimples(String(t)).toLowerCase().replace(/\s+/g, ' ').trim();
const chaveDe = (q) => `${igualar(q.enunciado)}|${JSON.stringify(q.figura ?? null)}`;

// { gerais: [], questoes: [{ q, problemas, semConta }] }. n = número do lote; existentes = questões que já estão no conteúdo.
export function conferirLote(recebidas, pedido, n, existentes) {
  const tema = PROVAS.olitef.temas[n - 1].id, ids = new Set(recebidas.map((q) => q.id));
  const gerais = [...pedido.keys()].filter((id) => !ids.has(id)).map((id) => `falta ${id}`);
  const vistos = new Set(), textos = new Map(existentes.map((q) => [chaveDe(q), q.id]));
  const questoes = recebidas.map((q) => {
    const p = [], linha = pedido.get(q.id);
    if (vistos.has(q.id)) p.push('ID repetido no lote');
    if (existentes.some((x) => x.id === q.id)) p.push('ID já existe no conteúdo');
    vistos.add(q.id);
    if (!linha) p.push('ID fora do pedido');
    else {
      for (const c of ['parte', 'dificuldade', 'correta']) if (q[c] !== linha[c]) p.push(`"${c}" é "${q[c]}" e o pedido diz "${linha[c]}"`);
      if (!!q.figura !== linha.figura) p.push(linha.figura ? 'o pedido quer figura' : 'o pedido não quer figura');
    }
    if (q.tema !== tema) p.push(`"tema" precisa ser "${tema}"`);
    if (q.caderno !== SO_TREINO) p.push(`"caderno" precisa ser ${SO_TREINO}`);
    const formato = problemasDaQuestao(q);
    p.push(...formato);
    const chave = chaveDe(q);
    if (textos.has(chave)) p.push(`mesmo enunciado de ${textos.get(chave)}`);
    else textos.set(chave, q.id);
    const tamanhos = (q.alternativas ?? []).map((a) => String(a).length), certa = tamanhos[LETRAS.indexOf(q.correta)];
    const maior = Math.max(...tamanhos.filter((_, i) => i !== LETRAS.indexOf(q.correta)));
    if (certa > maior + FOLGA_DA_CERTA) p.push(`alternativa certa bem mais longa que as outras (${certa} letras x ${maior})`);
    // A conta independente só roda em questão sem defeito de formato
    const conta = formato.length ? [] : conferirConta(q), semConta = conta.some((c) => c.startsWith('sem conta'));
    if (!semConta) p.push(...conta);
    return { q, problemas: p, semConta };
  });
  return { gerais, questoes };
}

// O que mudou do arquivo recebido para o rascunho: [onde, antes, depois]
export function mudancas(recebidas, atuais) {
  // Com código repetido no lote, vale a primeira questão de cada código
  const porId = (l) => new Map([...l].reverse().map((q) => [q.id, q]));
  const linhas = [], antes = porId(recebidas);
  const plano = (q) => Object.entries(q).flatMap(([k, v]) => (k === 'alternativas' ? v.map((a, i) => [`alternativa ${LETRAS[i]}`, a])
    : k === 'explicacao_alternativas' ? Object.entries(v).map(([l, m]) => [`motivo ${l}`, m]) : [[k, typeof v === 'string' ? v : JSON.stringify(v)]]));
  for (const q of porId(atuais).values()) {
    if (!antes.has(q.id)) continue;
    const a = new Map(plano(antes.get(q.id))), d = new Map(plano(q));
    for (const campo of new Set([...a.keys(), ...d.keys()])) if (a.get(campo) !== d.get(campo)) linhas.push([`${q.id} ${campo}`, a.get(campo) ?? '', d.get(campo) ?? '']);
  }
  return linhas;
}
