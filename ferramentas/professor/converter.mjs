// Converte o modelo de questão do professor (texto simples, ver materiais/modelo-questao-professor.md) para o formato do app.
// converterTexto(texto) -> { itens: [{ habilidade, ...questão, _linha }], erros: ["linha 12: ..."] }. Função pura (testada em professor.test.mjs).
// Frações escritas como 3/4 viram a fração desenhada; x^2 vira potência; -3/4 usa o sinal de menos tipográfico.
import { MENOS, frac } from '../geradores/util.mjs';
import { PROVAS, quantasAlternativas } from '../conteudo/regras-questao.mjs';

const SEM_ACENTO = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
const TIPOS = {
  'multipla escolha': 'multipla_escolha', multipla: 'multipla_escolha', numerica: 'numerica', 'verdadeiro ou falso': 'verdadeiro_falso', 'v/f': 'verdadeiro_falso', vf: 'verdadeiro_falso',
  lacuna: 'lacuna', predicao: 'predicao', 'analise do erro': 'analise_erro', analise_erro: 'analise_erro', ordenar: 'ordenar',
  'ligar pares': 'ligar_pares', ligar_pares: 'ligar_pares', 'calculo guiado': 'calculo_guiado', calculo_guiado: 'calculo_guiado',
};
const COMO_MULTIPLA = ['multipla_escolha', 'lacuna', 'predicao'];
const DIFICULDADES = { facil: 'facil', media: 'media', dificil: 'dificil' };
const FORMAS = { 'fracao irredutivel': 'fracao_irredutivel', fracao_irredutivel: 'fracao_irredutivel', fracao: 'fracao_irredutivel', decimal: 'decimal' };
const ROTULOS = ['habilidade', 'fonte', 'tipo', 'dificuldade', 'contexto', 'contextualizada', 'enunciado', 'resposta', 'forma', 'gabarito', 'conta', 'acertou', 'errou', 'ordem', 'prova'];
const SIM = ['sim', 's', 'true'], NAO = ['nao', 'n', 'false', ''];

// Texto do professor -> HTML do app.
export function paraHtml(t) {
  return t.trim()
    .replace(/(?<![\w/.,])-(\d+)\/(\d+)(?![\w/])/g, (_, n, d) => `${MENOS}${frac(n, d)}`)
    .replace(/(?<![\w/.,])(\d+)\/(\d+)(?![\w/])/g, (_, n, d) => frac(n, d))
    .replace(/(\w)\^(\d+)/g, '$1<sup>$2</sup>');
}

function lerCampos(linhas) {          // linhas: [{ n, t }] -> { campos: Map, alts: [], erros: [], linhasErro: [], passos: [], pares: [], resolucao: [], problemas: [] }
  const campos = new Map(), alts = [], erros = [], linhasErro = [], passos = [], pares = [], resolucao = [], problemas = [];
  let atual = null;
  for (const { n, t } of linhas) {
    if (!t.trim()) { atual = null; continue; }
    let m;
    if ((m = t.match(/^([A-E])\)\s*(.*?)(\s*\*)?\s*$/))) { alts.push({ letra: m[1], texto: m[2], certa: !!m[3], n }); atual = null; continue; }
    if ((m = t.match(/^Linha\s+(\d+):\s*(.*)$/i))) { linhasErro.push({ num: Number(m[1]), texto: m[2], n }); atual = null; continue; }
    if ((m = t.match(/^Passo\s+(\d+):\s*(.*)$/i))) { passos.push({ num: Number(m[1]), partes: m[2].split('|').map((x) => x.trim()), n }); atual = null; continue; }
    if ((m = t.match(/^Resolu[cç][aã]o\s+(\d+):\s*(.*)$/i))) { resolucao.push({ num: Number(m[1]), partes: m[2].split(/\s\|(?:\s|$)/).map((x) => x.trim()) }); atual = null; continue; }
    if ((m = t.match(/^Par:\s*(.*)$/i))) { pares.push({ partes: m[1].split('|').map((x) => x.trim()), n }); atual = null; continue; }
    if ((m = t.match(/^Erro\s+(.+?):\s*(.*)$/i))) { atual = { alvo: erros, item: { chave: m[1].trim(), motivo: m[2], n } }; erros.push(atual.item); continue; }
    if ((m = t.match(/^([A-Za-zÀ-ú]+):\s*(.*)$/)) && ROTULOS.includes(SEM_ACENTO(m[1]))) {
      const nome = SEM_ACENTO(m[1]);
      campos.set(nome, { valor: m[2], n }); atual = campos.get(nome); continue;
    }
    if ((m = t.match(/^([A-Za-zÀ-ú]+):/))) { problemas.push(`linha ${n}: rótulo "${m[1]}:" não existe (valem: Tipo, Dificuldade, Contexto, Enunciado, Resposta, Forma, Gabarito, Conta, Acertou, Errou, Habilidade, Fonte, Prova, Ordem, Linha N, Passo N, Par, Resolução N)`); atual = null; continue; }
    if (atual) { if (atual.item) atual.item.motivo += ` ${t.trim()}`; else atual.valor += ` ${t.trim()}`; continue; }
    problemas.push(`linha ${n}: não entendi "${t.trim().slice(0, 40)}" (use um rótulo como Enunciado:, Tipo:, Resposta:, A), Erro A:)`);
  }
  return { campos, alts, erros, linhasErro, passos, pares, resolucao, problemas };
}

function montarQuestao(bloco, cabecalho) {
  const { campos, alts, erros, linhasErro, passos, pares, resolucao, problemas } = lerCampos(bloco.linhas);
  const p = [...problemas], onde = (c) => `linha ${campos.get(c)?.n ?? bloco.n}`;
  const v = (c) => campos.get(c)?.valor.trim() ?? '';
  const falta = (c, nome) => { if (!v(c)) p.push(`linha ${bloco.n}: falta "${nome}:"`); };
  const tipo = TIPOS[SEM_ACENTO(v('tipo'))];
  if (!tipo) p.push(`${onde('tipo')}: "Tipo:" precisa ser múltipla escolha, numérica, verdadeiro ou falso, lacuna, predição, análise do erro, ordenar, ligar pares ou cálculo guiado (veio "${v('tipo')}")`);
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
  if (v('prova')) q.prova = SEM_ACENTO(v('prova'));      // OBMEP ou OLITEF: 5 alternativas
  if (q.prova && !PROVAS.includes(q.prova)) p.push(`${onde('prova')}: "Prova:" precisa ser OBMEP ou OLITEF (veio "${v('prova')}")`);
  if (COMO_MULTIPLA.includes(tipo)) {
    const n = quantasAlternativas(q);
    if (alts.map((a) => a.letra).join('') !== 'ABCDE'.slice(0, n)) p.push(`linha ${bloco.n}: são necessárias ${n} alternativas ${n === 5 ? 'A), B), C), D) e E)' : 'A), B), C) e D)'} nessa ordem (achei ${alts.length})`);
    const certas = alts.filter((a) => a.certa);
    if (certas.length !== 1) p.push(`linha ${bloco.n}: marque a alternativa certa com * no fim da linha (achei ${certas.length} marcadas)`);
    const motivos = {};
    for (const e of erros) {
      if (!/^[A-E]$/.test(e.chave)) p.push(`linha ${e.n}: em múltipla escolha use "Erro A:", "Erro B:"... (veio "Erro ${e.chave}:")`);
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
  } else if (tipo === 'analise_erro') {
    if (linhasErro.map((l) => l.num).join() !== linhasErro.map((_, i) => i + 1).join() || linhasErro.length < 3) p.push(`linha ${bloco.n}: escreva de 3 a 6 linhas "Linha 1:", "Linha 2:"... em ordem`);
    const g = SEM_ACENTO(v('gabarito')).replace(/^linha\s*/, '');
    if (!/^\d+$/.test(g)) p.push(`${onde('gabarito')}: "Gabarito:" precisa ser o número da linha com o erro (ex.: Gabarito: linha 2)`);
    q.linhas = linhasErro.map((l) => paraHtml(l.texto));
    q.correta = Number(g);
    q.explicacao_alternativas = Object.fromEntries(erros.filter((e) => /^\d+$/.test(e.chave)).map((e) => [e.chave, paraHtml(e.motivo)]));
  } else if (tipo === 'ordenar') {
    q.correta = v('ordem').split(';').map((x) => x.trim()).filter(Boolean);
    if (!v('ordem')) p.push(`linha ${bloco.n}: falta "Ordem:" (os itens na ordem certa, separados por ;)`);
  } else if (tipo === 'ligar_pares') {
    if (pares.some((x) => x.partes.length !== 2 || !x.partes[0] || !x.partes[1])) p.push(`linha ${bloco.n}: cada "Par:" tem dois lados separados por | (ex.: Par: 2x = 8 | 4)`);
    q.correta = pares.map((x) => [x.partes[0], x.partes[1] ?? '']);
  } else if (tipo === 'calculo_guiado') {
    if (passos.map((x) => x.num).join() !== passos.map((_, i) => i + 1).join() || passos.length < 2) p.push(`linha ${bloco.n}: escreva de 2 a 4 linhas "Passo 1: pergunta | resposta" em ordem`);
    const formas = passos.map((x) => FORMAS[SEM_ACENTO(x.partes[2] ?? '')]);
    passos.forEach((x) => { if (x.partes.length < 2 || !x.partes[1]) p.push(`linha ${x.n}: o passo precisa de "pergunta | resposta" (e, se quiser, "| forma")`); });
    q.passos = passos.map((x) => paraHtml(x.partes[0]));
    q.correta = passos.map((x) => x.partes[1] ?? '');
    if (formas.some(Boolean)) q.formas = formas.map((f) => f ?? null);
  }
  const comeco = tipo === 'verdadeiro_falso' && q.correta === false ? 'Correto, é falso!' : 'Correto!';
  const acerto = paraHtml(v('acertou'));
  q.explicacao_acerto = /^correto/i.test(acerto) ? acerto : `${comeco} ${acerto}`;
  q.explicacao_erro = paraHtml(v('errou'));
  if (resolucao.length) {              // F10.2: "Resolução 1: explicação | conta" (a conta é opcional)
    if (resolucao.some((r, i) => r.num !== i + 1)) p.push(`linha ${bloco.n}: escreva "Resolução 1:", "Resolução 2:"... em ordem`);
    if (resolucao.some((r) => r.partes.length > 2)) p.push(`linha ${bloco.n}: cada "Resolução" tem só uma conta: "explicação | conta" (módulo se escreve sem espaço dentro: |−3|)`);
    q.resolucao = resolucao.map(({ partes: [t, c] }) => ({ texto: paraHtml(t), ...(c ? { conta: paraHtml(c) } : {}) }));
  }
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
