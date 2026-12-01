// Motor de acerto por questão: compara a taxa de acerto real dos alunos com a dificuldade marcada (fácil/média/difícil).
// Uso (na raiz): node ferramentas/analisar-questoes.mjs [pasta-ou-arquivos...] [--min N] [--todas]
//   Sem argumento lê as exportações de ferramentas/saida/snapshots/ (alunos fictícios). Com exportações reais, passe a pasta
//   onde estão os .json que os alunos enviaram. Usa só a exportação mais recente de cada RA (elas são cumulativas).
//   --min N: só avalia questões com pelo menos N respostas (padrão 10). --todas: lista também as que estão na faixa.
// Faixas esperadas de acerto: fácil >= 70%, média 45% a 85%, difícil <= 70%. Fora da faixa = AVISO (decisão do professor).
// Também avisa quando uma "difícil" tem acerto maior que a média das "fáceis" do mesmo bloco (e vice-versa).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const FAIXAS = { facil: [70, 100], media: [45, 85], dificil: [0, 70] };
const NOME = { facil: 'fácil', media: 'média', dificil: 'difícil' };

// Mantém a exportação mais recente de cada RA e junta as respostas (sem repetir o mesmo id).
export function juntarRespostas(exportacoes) {
  const maisNova = new Map();
  for (const e of exportacoes) {
    const ra = e.perfil?.ra;
    if (!ra) continue;
    const atual = maisNova.get(ra);
    if (!atual || String(e.exported_at) > String(atual.exported_at)) maisNova.set(ra, e);
  }
  const vistas = new Set(), respostas = [];
  for (const e of maisNova.values()) {
    for (const r of e.respostas || []) {
      const chave = `${e.perfil.ra}:${r.id}`;
      if (vistas.has(chave)) continue;
      vistas.add(chave);
      respostas.push({ ...r, ra: e.perfil.ra });
    }
  }
  return { respostas, alunos: maisNova.size };
}

// Taxa de acerto e tempo médio por questão, cruzando com a dificuldade marcada.
export function calcular(respostas, questoes, min = 10) {
  const info = new Map(questoes.map((q) => [q.id, q]));
  const por = new Map();
  for (const r of respostas) {
    const q = info.get(r.questao_id);
    if (!q) continue;
    const a = por.get(q.id) || { id: q.id, bloco: q.bloco_id, dif: q.dificuldade, n: 0, certas: 0, tempo: 0 };
    a.n++; if (r.correta) a.certas++; a.tempo += Number(r.tempo_seg) || 0;
    por.set(q.id, a);
  }
  const linhas = [...por.values()].map((a) => ({ ...a, taxa: Math.round((100 * a.certas) / a.n), tempoMedio: Math.round(a.tempo / a.n) }));
  const validas = linhas.filter((l) => l.n >= min);
  const avisos = [];
  for (const l of validas) {
    const [de, ate] = FAIXAS[l.dif] || [0, 100];
    if (l.taxa < de) avisos.push({ ...l, msg: `acerto ${l.taxa}% abaixo do esperado para ${NOME[l.dif]} (mín. ${de}%): parece mais difícil` });
    else if (l.taxa > ate) avisos.push({ ...l, msg: `acerto ${l.taxa}% acima do esperado para ${NOME[l.dif]} (máx. ${ate}%): parece mais fácil` });
  }
  // Inversões dentro do bloco: média das fáceis x difíceis.
  const mediaDif = (b, d) => { const x = validas.filter((l) => l.bloco === b && l.dif === d); return x.length ? x.reduce((s, l) => s + l.taxa, 0) / x.length : null; };
  const inversoes = [];
  for (const b of new Set(validas.map((l) => l.bloco))) {
    const f = mediaDif(b, 'facil'), d = mediaDif(b, 'dificil');
    if (f !== null && d !== null && d > f) inversoes.push(`bloco ${b}: as difíceis (${Math.round(d)}%) acertam mais que as fáceis (${Math.round(f)}%)`);
  }
  return { linhas, validas, avisos, inversoes, semDados: questoes.length - por.size, poucas: linhas.length - validas.length };
}

function lerExportacoes(caminhos) {
  const arquivos = caminhos.flatMap((c) => (statSync(c).isDirectory()
    ? readdirSync(c).filter((f) => f.endsWith('.json')).map((f) => join(c, f)) : [c]));
  const lidas = [];
  for (const f of arquivos) {
    try { const j = JSON.parse(readFileSync(f, 'utf8')); if (j.perfil && j.respostas) lidas.push(j); } catch { /* ignora arquivo ilegível */ }
  }
  return lidas;
}

function principal() {
  const args = process.argv.slice(2);
  const i = args.indexOf('--min');
  const min = i >= 0 ? Number(args[i + 1]) : 10;
  const caminhos = args.filter((a, k) => !a.startsWith('--') && !(i >= 0 && k === i + 1));
  if (!caminhos.length) caminhos.push('ferramentas/saida/snapshots');
  const faltando = caminhos.filter((c) => !existsSync(c));
  if (faltando.length) { console.log(`FALHA  não encontrei: ${faltando.join(', ')}`); process.exit(1); }
  const dir = 'app-matematica-9ano/js/data/';
  const questoes = readdirSync(dir).filter((f) => /^questoes-lote.*\.json$/.test(f)).sort().flatMap((f) => JSON.parse(readFileSync(dir + f, 'utf8')));
  const { respostas, alunos } = juntarRespostas(lerExportacoes(caminhos));
  if (!respostas.length) { console.log('AVISO  nenhuma resposta encontrada nas exportações'); return; }
  const r = calcular(respostas, questoes, min);
  console.log(`${alunos} alunos, ${respostas.length} respostas, ${r.linhas.length} questões respondidas (${r.validas.length} com ${min}+ respostas)`);
  if (process.argv.includes('--todas')) r.validas.sort((a, b) => a.id.localeCompare(b.id)).forEach((l) => console.log(`       ${l.id} ${NOME[l.dif].padEnd(7)} ${String(l.taxa).padStart(3)}%  n=${l.n}  ${l.tempoMedio}s`));
  r.avisos.sort((a, b) => a.id.localeCompare(b.id)).forEach((a) => console.log(`AVISO  ${a.id} (${NOME[a.dif]}, n=${a.n}): ${a.msg}`));
  r.inversoes.forEach((m) => console.log(`AVISO  ${m}`));
  if (r.poucas) console.log(`       ${r.poucas} questões com menos de ${min} respostas (ignoradas)`);
  if (r.semDados) console.log(`       ${r.semDados} questões ainda sem nenhuma resposta`);
  console.log(!r.avisos.length && !r.inversoes.length ? 'OK     taxas de acerto coerentes com a dificuldade marcada' : `\n${r.avisos.length + r.inversoes.length} aviso(s): decidir se muda o rótulo ou a questão.`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) principal();
