// Regras dos tipos novos de questão (Etapa 6): lacuna, predição, análise do erro, ordenar, ligar pares e cálculo guiado.
// problemasTipoNovo(q, problemasMultipla) devolve a lista de problemas da parte que depende do tipo.
// Formato de cada tipo: materiais/funcionalidades/etapa-06-tipos-questao.md (seção "Situação").
import { lerNumero, conferirNumerica, FORMAS } from '../../app-matematica-9ano/js/motor/resposta-numerica.js';

export const TIPOS_NOVOS = ['lacuna', 'predicao', 'analise_erro', 'ordenar', 'ligar_pares', 'calculo_guiado'];
export const CAMPOS_NOVOS = {
  lacuna: ['alternativas', 'correta', 'explicacao_alternativas'],
  predicao: ['alternativas', 'correta', 'explicacao_alternativas'],
  analise_erro: ['linhas', 'correta', 'explicacao_alternativas'],
  ordenar: ['correta', 'itens'],
  ligar_pares: ['correta', 'esquerda', 'direita'],
  calculo_guiado: ['passos', 'correta', 'formas', 'erros_previstos'],
};

const texto = (v) => typeof v === 'string' && v.trim() !== '';
const listaDeTextos = (v, min, max) => Array.isArray(v) && v.length >= min && v.length <= max && v.every(texto);
const semRepetir = (v) => new Set(v.map((x) => x.trim())).size === v.length;
const mesmoConjunto = (a, b) => a.length === b.length && [...a].sort().join('\u0000') === [...b].sort().join('\u0000');

function analiseErro(q) {
  const p = [];
  if (!listaDeTextos(q.linhas, 3, 6)) return ['"linhas" precisa ser a resolução do colega em 3 a 6 linhas com texto'];
  if (!Number.isInteger(q.correta) || q.correta < 1 || q.correta > q.linhas.length) p.push(`"correta" precisa ser o número da linha com o erro (1 a ${q.linhas.length})`);
  const motivos = q.explicacao_alternativas ?? {};
  Object.keys(motivos).forEach((k) => {
    if (!/^\d+$/.test(k) || Number(k) < 1 || Number(k) > q.linhas.length) p.push(`"explicacao_alternativas" tem a chave ${k}, que não é uma linha`);
    else if (Number(k) === q.correta) p.push('a linha com o erro não deve ter motivo de "linha certa"');
    else if (!texto(motivos[k])) p.push(`linha ${k}: motivo vazio`);
  });
  return p;
}

function ordenar(q) {
  if (!listaDeTextos(q.correta, 3, 6)) return ['"correta" precisa ser a lista na ordem certa, com 3 a 6 itens'];
  const p = [];
  if (!semRepetir(q.correta)) p.push('itens repetidos em "correta"');
  if (q.itens !== undefined && !(listaDeTextos(q.itens, 3, 6) && mesmoConjunto(q.itens, q.correta))) p.push('"itens" precisa ter os mesmos itens de "correta"');
  return p;
}

function ligarPares(q) {
  const ok = Array.isArray(q.correta) && q.correta.length >= 3 && q.correta.length <= 5
    && q.correta.every((par) => Array.isArray(par) && par.length === 2 && par.every(texto));
  if (!ok) return ['"correta" precisa ser de 3 a 5 pares ["esquerda", "direita"] com texto'];
  const p = [];
  const esq = q.correta.map((x) => x[0]), dir = q.correta.map((x) => x[1]);
  if (!semRepetir(esq)) p.push('itens da esquerda repetidos');
  if (!semRepetir(dir)) p.push('itens da direita repetidos (cada um só pode combinar com um)');
  if (q.esquerda !== undefined && !(Array.isArray(q.esquerda) && mesmoConjunto(q.esquerda, esq))) p.push('"esquerda" precisa ter os mesmos itens da esquerda de "correta"');
  if (q.direita !== undefined && !(Array.isArray(q.direita) && mesmoConjunto(q.direita, dir))) p.push('"direita" precisa ter os mesmos itens da direita de "correta"');
  return p;
}

function calculoGuiado(q) {
  if (!listaDeTextos(q.passos, 2, 4)) return ['"passos" precisa ter de 2 a 4 passos com texto'];
  const n = q.passos.length;
  if (!Array.isArray(q.correta) || q.correta.length !== n) return [`"correta" precisa ter uma resposta por passo (${n})`];
  const p = [];
  if (q.formas !== undefined && !(Array.isArray(q.formas) && q.formas.length === n)) p.push(`"formas" precisa ter ${n} itens (null quando o passo aceita qualquer escrita)`);
  if (q.erros_previstos !== undefined && !(Array.isArray(q.erros_previstos) && q.erros_previstos.length === n)) p.push(`"erros_previstos" precisa ter ${n} listas (uma por passo; [] quando não há)`);
  q.correta.forEach((r, i) => {
    const forma = q.formas?.[i] ?? undefined;
    if (typeof r !== 'string' || !lerNumero(r)) { p.push(`passo ${i + 1}: a resposta precisa ser um número que o app consiga ler (veio ${JSON.stringify(r)})`); return; }
    if (forma !== undefined && !FORMAS.includes(forma)) p.push(`passo ${i + 1}: "forma" precisa ser ${FORMAS.join(' ou ')} ou null`);
    else if (!conferirNumerica(r, { resposta: r, forma }).certa) p.push(`passo ${i + 1}: a própria resposta não está na forma pedida`);
    const gab = lerNumero(r).valor;
    (q.erros_previstos?.[i] ?? []).forEach((e, j) => {
      const v = lerNumero(e?.resposta);
      if (!v) p.push(`passo ${i + 1}, erro previsto ${j + 1}: "resposta" ilegível`);
      else if (v.valor.n === gab.n && v.valor.d === gab.d) p.push(`passo ${i + 1}, erro previsto ${j + 1}: tem o mesmo valor da resposta certa`);
      if (!texto(e?.motivo)) p.push(`passo ${i + 1}, erro previsto ${j + 1}: sem "motivo"`);
    });
  });
  return p;
}

// problemasMultipla: a regra da múltipla escolha (lacuna e predição seguem a mesma).
export function problemasTipoNovo(q, problemasMultipla) {
  if (q.tipo === 'lacuna') {
    const p = problemasMultipla(q);
    if (!/_{3,}/.test(q.enunciado ?? '')) p.push('a lacuna precisa de "___" no enunciado, no lugar do que falta');
    return p;
  }
  if (q.tipo === 'predicao') return problemasMultipla(q);
  if (q.tipo === 'analise_erro') return analiseErro(q);
  if (q.tipo === 'ordenar') return ordenar(q);
  if (q.tipo === 'ligar_pares') return ligarPares(q);
  return calculoGuiado(q);
}
