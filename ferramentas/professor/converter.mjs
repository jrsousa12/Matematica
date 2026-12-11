// Converte o modelo de questão do professor (texto simples, ver materiais/modelo-questao-professor.md) para o formato do app.
// converterTexto(texto) -> { itens: [{ habilidade, ...questão, _linha }], erros: ["linha 12: ..."] }. Função pura (testada em professor.test.mjs).
// Frações escritas como 3/4 viram a fração desenhada; x^2 vira potência; -3/4 usa o sinal de menos tipográfico.
import { MENOS, frac } from '../geradores/util.mjs';

const SEM_ACENTO = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
const TIPOS = { 'multipla escolha': 'multipla_escolha', multipla: 'multipla_escolha', numerica: 'numerica', 'verdadeiro ou falso': 'verdadeiro_falso', 'v/f': 'verdadeiro_falso', vf: 'verdadeiro_falso' };
const DIFICULDADES = { facil: 'facil', media: 'media', dificil: 'dificil' };
const FORMAS = { 'fracao irredutivel': 'fracao_irredutivel', fracao_irredutivel: 'fracao_irredutivel', fracao: 'fracao_irredutivel', decimal: 'decimal' };
const ROTULOS = ['habilidade', 'fonte', 'tipo', 'dificuldade', 'contexto', 'contextualizada', 'enunciado', 'resposta', 'forma', 'gabarito', 'conta', 'acertou', 'errou'];
const SIM = ['sim', 's', 'true'], NAO = ['nao', 'n', 'false', ''];

// Texto do professor -> HTML do app.
export function paraHtml(t) {
  return t.trim()
    .replace(/(?<![\w/.,])-(\d+)\/(\d+)(?![\w/])/g, (_, n, d) => `${MENOS}${frac(n, d)}`)
    .replace(/(?<![\w/.,])(\d+)\/(\d+)(?![\w/])/g, (_, n, d) => frac(n, d))
    .replace(/(\w)\^(\d+)/g, '$1<sup>$2</sup>');
}

function lerCampos(linhas) {          // linhas: [{ n, t }] -> { campos: Map, alts: [], erros: [], problemas: [] }
  const campos = new Map(), alts = [], erros = [], problemas = [];
  let atual = null;
  for (const { n, t } of linhas) {
    if (!t.trim()) { atual = null; continue; }
    let m;
    if ((m = t.match(/^([A-D])\)\s*(.*?)(\s*\*)?\s*$/))) { alts.push({ letra: m[1], texto: m[2], certa: !!m[3], n }); atual = null; continue; }
    if ((m = t.match(/^Erro\s+(.+?):\s*(.*)$/i))) { atual = { alvo: erros, item: { chave: m[1].trim(), motivo: m[2], n } }; erros.push(atual.item); continue; }
    if ((m = t.match(/^([A-Za-zÀ-ú]+):\s*(.*)$/)) && ROTULOS.includes(SEM_ACENTO(m[1]))) {
      const nome = SEM_ACENTO(m[1]);
      campos.set(nome, { valor: m[2], n }); atual = campos.get(nome); continue;
    }
    if ((m = t.match(/^([A-Za-zÀ-ú]+):/))) { problemas.push(`linha ${n}: rótulo "${m[1]}:" não existe (valem: Tipo, Dificuldade, Contexto, Enunciado, Resposta, Forma, Gabarito, Conta, Acertou, Errou, Habilidade, Fonte)`); atual = null; continue; }
    if (atual) { if (atual.item) atual.item.motivo += ` ${t.trim()}`; else atual.valor += ` ${t.trim()}`; continue; }
    problemas.push(`linha ${n}: não entendi "${t.trim().slice(0, 40)}" (use um rótulo como Enunciado:, Tipo:, Resposta:, A), Erro A:)`);
  }
  return { campos, alts, erros, problemas };
}

function montarQuestao(bloco, cabecalho) {
  const { campos, alts, erros, problemas } = lerCampos(bloco.linhas);
  const p = [...problemas], onde = (c) => `linha ${campos.get(c)?.n ?? bloco.n}`;
  const v = (c) => campos.get(c)?.valor.trim() ?? '';
  const falta = (c, nome) => { if (!v(c)) p.push(`linha ${bloco.n}: falta "${nome}:"`); };
  const tipo = TIPOS[SEM_ACENTO(v('tipo'))];
  if (!tipo) p.push(`${onde('tipo')}: "Tipo:" precisa ser múltipla escolha, numérica ou verdadeiro ou falso (veio "${v('tipo')}")`);
  const dificuldade = DIFICULDADES[SEM_ACENTO(v('dificuldade'))];
  if (!dificuldade) p.push(`${onde('dificuldade')}: "Dificuldade:" precisa ser fácil, média ou difícil (veio "${v('dificuldade')}")`);
  const ctx = SEM_ACENTO(v('contexto') || v('contextualizada'));
  if (!SIM.includes(ctx) && !NAO.includes(ctx)) p.push(`${onde('contexto')}: "Contexto:" precisa ser sim ou não`);
  falta('enunciado', 'Enunciado'); falta('acertou', 'Acertou'); falta('errou', 'Errou');
  const habilidade = v('habilidade') || cabecalho.habilidade;
  if (!habilidade) p.push(`linha ${bloco.n}: falta "Habilidade:" (no começo do arquivo ou na questão)`);
  const fonteTxt = v('fonte') || cabecalho.fonte || 'autoral';
  const fonte = SEM_ACENTO(fonteTxt) === 'autoral' ? { tipo: 'autoral' } : { tipo: 'publica', referencia: fonteTxt };
  const q = { habilidade, tipo, dificuldade, contextualizada: SIM.includes(ctx), enunciado: paraHtml(v('enunciado')), fonte };
  if (v('conta')) q.conta = v('conta');
  if (tipo === 'multipla_escolha') {
    if (alts.length !== 4 || alts.map((a) => a.letra).join('') !== 'ABCD') p.push(`linha ${bloco.n}: são necessárias 4 alternativas A), B), C) e D) nessa ordem (achei ${alts.length})`);
    const certas = alts.filter((a) => a.certa);
    if (certas.length !== 1) p.push(`linha ${bloco.n}: marque a alternativa certa com * no fim da linha (achei ${certas.length} marcadas)`);
    const motivos = {};
    for (const e of erros) {
      if (!/^[A-D]$/.test(e.chave)) p.push(`linha ${e.n}: em múltipla escolha use "Erro A:", "Erro B:"... (veio "Erro ${e.chave}:")`);
      else motivos[e.chave] = paraHtml(e.motivo);
    }
    Object.assign(q, { alternativas: alts.map((a) => paraHtml(a.texto)), correta: certas[0]?.letra, explicacao_alternativas: motivos });
  } else if (tipo === 'numerica') {
    falta('resposta', 'Resposta');
    q.resposta = v('resposta');
    const forma = FORMAS[SEM_ACENTO(v('forma'))];
    if (v('forma') && !forma) p.push(`${onde('forma')}: "Forma:" precisa ser fração irredutível ou decimal`);
    if (forma) q.forma = forma;
    q.erros_previstos = erros.map((e) => ({ resposta: e.chave, motivo: paraHtml(e.motivo) }));
  } else if (tipo === 'verdadeiro_falso') {
    const g = SEM_ACENTO(v('gabarito'));
    if (!['verdadeiro', 'falso', 'v', 'f'].includes(g)) p.push(`${onde('gabarito')}: "Gabarito:" precisa ser verdadeiro ou falso`);
    q.correta = ['verdadeiro', 'v'].includes(g);
  }
  const comeco = tipo === 'verdadeiro_falso' && q.correta === false ? 'Correto, é falso!' : 'Correto!';
  const acerto = paraHtml(v('acertou'));
  q.explicacao_acerto = /^correto/i.test(acerto) ? acerto : `${comeco} ${acerto}`;
  q.explicacao_erro = paraHtml(v('errou'));
  return { q, p };
}

export function converterTexto(texto) {
  const linhas = texto.split(/\r?\n/).map((t, i) => ({ n: i + 1, t }));
  const cabecalho = {}, blocos = [], erros = [];
  let atual = null;
  for (const l of linhas) {
    if (/^##\s/.test(l.t) || /^---\s*$/.test(l.t)) { atual = /^##\s/.test(l.t) ? { n: l.n, linhas: [] } : null; if (atual) blocos.push(atual); continue; }
    if (atual) { atual.linhas.push(l); continue; }
    const m = l.t.match(/^(Habilidade|Fonte):\s*(.+)$/i);
    if (m) cabecalho[m[1].toLowerCase()] = m[2].trim();
  }
  if (!blocos.length) erros.push('não achei nenhuma questão: cada uma começa com uma linha "## Questão"');
  const itens = [];
  for (const b of blocos) {
    const { q, p } = montarQuestao(b, cabecalho);
    p.forEach((m) => erros.push(m));
    if (!p.length) itens.push({ ...q, _linha: b.n });
  }
  return { itens, erros };
}
