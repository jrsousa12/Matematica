// Motor de estrutura: confere o formato de cada questão e o equilíbrio do conjunto.
// Uso (na raiz): node ferramentas/conferir-estrutura.mjs   (FALHA = defeito; AVISO = desequilíbrio para o professor decidir)
// Por questão: IDs únicos, 4 alternativas diferentes, "correta" entre A-D, motivo em toda alternativa errada,
// explicações de acerto e de erro, tags HTML balanceadas, enunciado não repetido.
// No conjunto: 15 questões por bloco (5 fáceis, 6 médias, 4 difíceis) e letras certas equilibradas (AVISO).
import { readFileSync, readdirSync } from 'node:fs';

const dir = 'app-matematica-9ano/js/data/';
const questoes = readdirSync(dir).filter((f) => /^questoes-lote.*\.json$/.test(f)).sort()
  .flatMap((f) => JSON.parse(readFileSync(dir + f, 'utf8')));
let falhas = 0, avisos = 0;
const falha = (m) => { falhas++; console.log(`FALHA ${m}`); };
const aviso = (m) => { avisos++; console.log(`AVISO ${m}`); };
const LETRAS = ['A', 'B', 'C', 'D'];
const TAGS = ['span', 'strong', 'b', 'em', 'i', 'sup', 'sub'];
const conta = (t, re) => (t.match(re) || []).length;

const ids = new Set(), enunciados = new Map();
for (const q of questoes) {
  const id = q.id;
  if (ids.has(id)) falha(`${id}: ID repetido`);
  ids.add(id);
  const alts = q.alternativas;
  if (!Array.isArray(alts) || alts.length !== 4) { falha(`${id}: precisa de 4 alternativas`); continue; }
  if (new Set(alts.map((a) => String(a).trim())).size < 4) falha(`${id}: alternativas repetidas`);
  if (!LETRAS.includes(q.correta)) falha(`${id}: "correta" inválida (${q.correta})`);
  const motivos = q.explicacao_alternativas || {};
  LETRAS.filter((l) => l !== q.correta).forEach((l) => { if (!String(motivos[l] || '').trim()) falha(`${id}: alternativa ${l} sem motivo`); });
  if (motivos[q.correta]) falha(`${id}: a alternativa correta não deve ter motivo de erro`);
  if (!String(q.explicacao_acerto || '').trim()) falha(`${id}: sem explicacao_acerto`);
  if (!String(q.explicacao_erro || '').trim()) falha(`${id}: sem explicacao_erro`);
  const texto = JSON.stringify(q);
  for (const t of TAGS) {
    if (conta(texto, new RegExp(`<${t}[ >]`, 'g')) !== conta(texto, new RegExp(`</${t}>`, 'g'))) falha(`${id}: tag <${t}> desbalanceada`);
  }
  if (enunciados.has(q.enunciado)) falha(`${id}: enunciado igual ao de ${enunciados.get(q.enunciado)}`);
  enunciados.set(q.enunciado, id);
}

// Conjunto
const porBloco = {};
for (const q of questoes) {
  const b = (porBloco[q.bloco_id] ||= { facil: 0, media: 0, dificil: 0, total: 0 });
  b[q.dificuldade] = (b[q.dificuldade] || 0) + 1; b.total++;
}
for (const [b, c] of Object.entries(porBloco)) {
  if (c.total !== 15 || c.facil !== 5 || c.media !== 6 || c.dificil !== 4) aviso(`bloco ${b}: ${c.total} questões (${c.facil} fáceis, ${c.media} médias, ${c.dificil} difíceis; esperado 15 = 5/6/4)`);
}
const letras = Object.fromEntries(LETRAS.map((l) => [l, questoes.filter((q) => q.correta === l).length]));
const media = questoes.length / 4;
LETRAS.forEach((l) => { if (Math.abs(letras[l] - media) > media * 0.15) aviso(`letra ${l} é a certa em ${letras[l]} questões (média ${media.toFixed(1)}); redistribuir`); });

if (!falhas && !avisos) console.log(`OK     estrutura: ${questoes.length} questões, letras ${LETRAS.map((l) => `${l} ${letras[l]}`).join(', ')}`);
console.log(falhas ? `\n${falhas} falha(s), ${avisos} aviso(s).` : avisos ? `\n${avisos} aviso(s).` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
