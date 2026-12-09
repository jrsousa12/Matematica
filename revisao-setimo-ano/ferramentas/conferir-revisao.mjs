// Motor de revisão da Revisão 7º ano: passa todas as questões (autorais e geradas) pelos motores do projeto e gera a ficha do professor.
// Uso (na raiz do repositório): node revisao-setimo-ano/ferramentas/conferir-revisao.mjs [--detalhe]
// 1. Estrutura: regras do formato 2027 (ferramentas/conteudo/regras-questao.mjs), com motivo em toda alternativa errada.
// 2. Cálculo: refaz a conta de cada questão com frações exatas (ferramentas/calculo/racional.mjs). Autorais: conta escrita aqui;
//    geradas: a conta que o gerador guardou em q.conta.
// 3. Conjunto: 55 por tema (15 múltipla, 20 V/F, 15 numéricas, 5 associar), V/F meio a meio, nível 1, 2 ou 3 (15+ de cada),
//    IDs e enunciados únicos.
// Explicações: toda questão tem explicação; toda alternativa errada tem motivo; toda numérica tem erro previsto com motivo.
// 4. Ficha: revisao-setimo-ano/revisao-questoes.md, com caixas para o professor marcar.
import { writeFileSync } from 'node:fs';
import { avaliar, valorAlternativa, ultimoNumero } from '../../ferramentas/calculo/racional.mjs';
import { QUESTOES } from '../js/dados/questoes.js';
import { lerNumero } from '../js/motor/util.js';

// Contas escritas a partir do enunciado. vf: a afirmação é verdadeira se expr = igual. associar: uma conta por par.
const SOLUCOES = {
  r01: '40 ÷ 5 × 8', r03: '12 ÷ 3 × 5', r04: '4 × 6 ÷ 8', r07: '80 × 3 ÷ 60', r08: '6 ÷ 30 × 35',
  r06: ['12 × 3 ÷ 1', '2 × 20 ÷ 5', '60 × 35 ÷ 30', '4 × 25 ÷ 10'],
  j01: '500 × 2% × 3', j02: '1200 + 1200 × 5% × 4', j05: '(230 - 200) ÷ 200', j07: '800 × 3% × 5',
  j08: '10 × 55 - 500', j10: '60 ÷ (400 × 5%)', j09: { expr: '10% × 2', igual: '20%' },
  p02: '6', p03: '3 ÷ 6', p05: '3 ÷ (3 + 5)', p08: '3 ÷ 10 × 100', p09: '2 × 2',
  r11: { expr: '4 ÷ 2 × 10', igual: '5' }, j11: { expr: '1000 × 2% × 2', igual: '200' }, p11: { expr: '2 ÷ (2 + 6)', igual: '1 ÷ 3' },
  p06: ['1 ÷ 2', '1 ÷ 4', '3 ÷ 4', '1 ÷ 5'], p04: { expr: '0 ÷ 6', igual: '0' }, p10: { expr: '6 ÷ 6', igual: '100%' },
};
// Questões de conceito: resposta que eu dou lendo o enunciado (o motor compara com o gabarito).
const LIDAS = {
  r02: false, r05: true, r10: true, r09: 'a · d = b · c', j03: true, j04: false, p01: '{cara, coroa}', p07: false,
  j06: ['Valor inicial emprestado ou aplicado', 'Valor pago pelo uso do dinheiro', 'Capital mais juros', 'Porcentagem cobrada por período'],
};

// Regras do formato 2027 quando o repositório as tem; sem elas (ex.: no main), as mesmas regras em versão local.
const texto = (v) => typeof v === 'string' && v.trim() !== '';
function regrasLocais(q) {
  const p = [];
  if (q.tipo === 'multipla_escolha') {
    if (q.alternativas?.length !== 4 || !q.alternativas.every(texto)) return ['precisa de 4 alternativas com texto'];
    if (new Set(q.alternativas.map((a) => a.trim())).size < 4) p.push('alternativas repetidas');
    'BCD'.split('').forEach((l) => { if (!texto(q.explicacao_alternativas?.[l])) p.push(`alternativa ${l} sem motivo do erro`); });
  } else if (q.tipo === 'numerica') {
    (q.erros_previstos ?? []).forEach((e, i) => { if (!texto(e?.motivo)) p.push(`erro previsto ${i + 1}: sem "motivo"`); });
  } else if (typeof q.correta !== 'boolean') p.push('"correta" precisa ser true ou false');
  return p;
}
let problemasDoTipo = regrasLocais;
try { ({ problemasDoTipo } = await import('../../ferramentas/conteudo/regras-questao.mjs')); } catch { /* usa as regras locais */ }

const detalhe = process.argv.includes('--detalhe');
const cont = { falhas: 0, avisos: 0, conta: 0, lida: 0, sem: [] };
const falha = (q, m) => { cont.falhas++; console.log(`FALHA ${q.id}: ${m}`); };
const aviso = (m) => { cont.avisos++; console.log(`AVISO ${m}`); };
const ok = (q, m) => { if (detalhe) console.log(`ok    ${q.id}: ${m}`); };
const fmt = (n) => String(n).replace('.', ',');

// Questão no formato 2027, para usar as regras do projeto (a certa vira a letra A; o app embaralha na tela).
function para2027(q) {
  if (q.tipo === 'multipla') {
    const motivos = Object.fromEntries((q.motivos ?? []).map((m, i) => ['BCD'[i], m]));
    return { tipo: 'multipla_escolha', alternativas: q.alternativas, correta: 'A', explicacao_alternativas: motivos };
  }
  if (q.tipo === 'numero') {
    return { tipo: 'numerica', resposta: fmt(q.resposta), erros_previstos: (q.erros ?? []).map((e) => ({ resposta: fmt(e.resposta), motivo: e.motivo })) };
  }
  return { tipo: 'verdadeiro_falso', correta: q.resposta };
}

function estrutura(q) {
  if (![1, 2, 3].includes(q.nivel)) falha(q, `nível "${q.nivel}" (precisa ser 1, 2 ou 3)`);
  if (!q.explicacao?.trim()) falha(q, 'sem explicação');
  if (q.tipo === 'numero' && !(q.erros ?? []).length) falha(q, 'numérica sem erro previsto (o aluno que errar fica sem o motivo)');
  if (q.tipo === 'associar') {
    if (!Array.isArray(q.pares) || q.pares.length < 3) return falha(q, 'associar precisa de 3 pares ou mais');
    if (new Set(q.pares.map((p) => p[0])).size < q.pares.length) falha(q, 'coluna da esquerda repetida');
    if (new Set(q.pares.map((p) => p[1])).size < q.pares.length) falha(q, 'coluna da direita repetida (duas ligações certas)');
    return;
  }
  problemasDoTipo(para2027(q)).forEach((p) => falha(q, `[regras 2027] ${p}`));
  if (q.tipo === 'numero') {
    if (lerNumero(fmt(q.resposta)) !== q.resposta) falha(q, 'o app não lê a própria resposta');
    (q.erros ?? []).forEach((e) => { if (lerNumero(fmt(e.resposta)) !== e.resposta) falha(q, `o app não lê o erro previsto ${fmt(e.resposta)}`); });
  }
}

function calculo(q) {
  const sol = SOLUCOES[q.id] ?? q.conta;
  if (sol === undefined) {
    if (!(q.id in LIDAS)) return cont.sem.push(q.id);
    cont.lida++;
    const gab = q.tipo === 'vf' ? q.resposta : q.tipo === 'multipla' ? q.alternativas[0] : q.pares?.map((p) => p[1]);
    if (JSON.stringify(gab) !== JSON.stringify(LIDAS[q.id])) falha(q, `[leitura] respondi ${JSON.stringify(LIDAS[q.id])}, mas o gabarito diz ${JSON.stringify(gab)}`);
    else ok(q, 'leitura confere');
    return;
  }
  cont.conta++;
  try {
    if (q.tipo === 'associar') {
      sol.forEach((expr, i) => {
        const v = avaliar(expr);
        const lado = q.pares[i][1];
        const achado = valorAlternativa(lado) ?? ultimoNumero(lado);
        const outros = q.pares.filter((p, k) => k !== i && (valorAlternativa(p[1]) ?? ultimoNumero(p[1]))?.igual(v));
        if (!achado?.igual(v)) falha(q, `par ${i + 1}: ${expr} = ${v}, mas está ligado a "${lado}"`);
        else if (outros.length) falha(q, `par ${i + 1}: ${expr} = ${v} também serve para "${outros[0][1]}"`);
      });
      return ok(q, 'todos os pares conferem');
    }
    if (q.tipo === 'vf') {
      const verdade = avaliar(sol.expr).igual(avaliar(sol.igual));
      if (verdade !== q.resposta) falha(q, `${sol.expr} ${verdade ? '=' : '≠'} ${sol.igual}, mas o gabarito diz ${q.resposta ? 'Verdadeiro' : 'Falso'}`);
      return ok(q, `${sol.expr} = ${sol.igual}`);
    }
    const v = avaliar(sol);
    if (q.tipo === 'numero') {
      if (!v.igual(avaliar(fmt(q.resposta)))) return falha(q, `${sol} = ${v}, mas a resposta é ${fmt(q.resposta)}`);
      (q.erros ?? []).forEach((e) => { if (v.igual(avaliar(fmt(e.resposta)))) falha(q, `erro previsto ${fmt(e.resposta)} é igual à resposta certa`); });
      return ok(q, `${sol} = ${v}`);
    }
    const valores = q.alternativas.map((a) => valorAlternativa(q.porcento ? a.replace('%', '') : a.replace(' km/h', '')));
    const achadas = valores.map((x, i) => (x?.igual(v) ? i : -1)).filter((i) => i >= 0);
    if (!achadas.length) falha(q, `${sol} = ${v} não está nas alternativas`);
    else if (achadas[0] !== 0) falha(q, `${sol} = ${v} é "${q.alternativas[achadas[0]]}", mas a marcada como certa é "${q.alternativas[0]}"`);
    else if (achadas.length > 1) falha(q, `${sol} = ${v} vale para mais de uma alternativa`);
    else ok(q, `${sol} = ${v}`);
  } catch (e) {
    falha(q, `conta inválida (${e.message})`);
  }
}

QUESTOES.forEach((q) => { estrutura(q); calculo(q); });

// Conjunto
const ids = QUESTOES.map((q) => q.id);
if (new Set(ids).size < ids.length) falha({ id: 'conjunto' }, 'IDs repetidos');
if (new Set(QUESTOES.map((q) => q.enunciado + (q.pares ? JSON.stringify(q.pares) : ''))).size < QUESTOES.length) falha({ id: 'conjunto' }, 'enunciados repetidos');
const NOMES = { regra: 'Regra de três', juros: 'Juros simples', prob: 'Probabilidade' };
for (const tema of Object.keys(NOMES)) {
  const qs = QUESTOES.filter((q) => q.tema === tema);
  const META = { multipla: 15, vf: 20, numero: 15, associar: 5 };
  for (const [tipo, n] of Object.entries(META)) {
    const tem = qs.filter((q) => q.tipo === tipo).length;
    if (tem !== n) falha({ id: tema }, `${tem} questões de ${tipo} (o combinado é ${n})`);
  }
  const vf = qs.filter((q) => q.tipo === 'vf');
  const v = vf.filter((q) => q.resposta).length;
  const tipos = ['multipla', 'vf', 'numero', 'associar'].map((t) => qs.filter((q) => q.tipo === t).length).join('/');
  const niveis = [1, 2, 3].map((n) => qs.filter((q) => q.nivel === n).length);
  console.log(`OK    ${NOMES[tema]}: ${qs.length} questões (múltipla/VF/numérica/associar = ${tipos}; níveis 1/2/3 = ${niveis.join('/')}); V/F: ${v} Verdadeiro e ${vf.length - v} Falso`);
  niveis.forEach((n, i) => { if (n < 15) falha({ id: tema }, `só ${n} questões de nível ${i + 1} (o combinado é 15 ou mais)`); });
  if (v * 2 !== vf.length) falha({ id: tema }, `V/F desequilibradas: ${v} Verdadeiro e ${vf.length - v} Falso`);
}
console.log(`${cont.falhas ? 'FALHA' : 'OK   '} ${cont.conta} conferidas por conta, ${cont.lida} por leitura (de ${QUESTOES.length})`);
const motivos = QUESTOES.reduce((s, q) => s + (q.motivos?.length ?? 0) + (q.erros?.length ?? 0), 0);
console.log(`OK    explicações: ${QUESTOES.filter((q) => q.explicacao?.trim()).length} de ${QUESTOES.length} questões; ${motivos} motivos de erro (alternativas erradas e erros previstos)`);
if (cont.sem.length) aviso(`${cont.sem.length} sem conferência (conferir a mão): ${cont.sem.join(' ')}`);

// Ficha do professor
const NOME_TIPO = { multipla: 'múltipla escolha', vf: 'verdadeiro ou falso', numero: 'numérica', associar: 'associar' };
const L = ['# Revisão 7º ano: ficha das questões (professor-autor)', '',
  'Gerada por `node revisao-setimo-ano/ferramentas/conferir-revisao.mjs`. Marque `[x]` quando revisar e anote correções em "Obs.".', ''];
for (const [tema, nome] of Object.entries(NOMES)) {
  L.push(`## ${nome}`, '');
  for (const q of QUESTOES.filter((x) => x.tema === tema)) {
    L.push(`- [ ] **${q.id}** (${NOME_TIPO[q.tipo]}, nível ${q.nivel}${q.conta ? ', gerada' : ''}) ${q.enunciado}`);
    if (q.tipo === 'multipla') q.alternativas.forEach((a, i) => L.push(`    - ${a}${i === 0 ? '  **(correta)**' : ` (por que está errada: ${q.motivos?.[i - 1] ?? "SEM MOTIVO"})`}`));
    if (q.tipo === 'vf') L.push(`    - Gabarito: **${q.resposta ? 'Verdadeiro' : 'Falso'}**`);
    if (q.tipo === 'numero') {
      L.push(`    - Resposta: **${[q.prefixo, fmt(q.resposta), q.unidade].filter(Boolean).join(' ')}**`);
      (q.erros ?? []).forEach((e) => L.push(`    - Erro previsto ${fmt(e.resposta)}: ${e.motivo}`));
    }
    if (q.tipo === 'associar') q.pares.forEach(([e, d]) => L.push(`    - ${e} → **${d}**`));
    L.push(`    - Explicação: ${q.explicacao}`, '    - Obs.: ____________________', '');
  }
}
writeFileSync(new URL('../revisao-questoes.md', import.meta.url), L.join('\n'));
console.log('OK    ficha gerada: revisao-setimo-ano/revisao-questoes.md');
process.exit(cont.falhas ? 1 : 0);
