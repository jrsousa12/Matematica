// Código de cada questão do lote (decisão A do professor, 18/12/2026; plano materiais/plano-fase6-motores.md, passo 6.1b).
// Formato <habilidade>-L<lote>-<NN> (ex.: 9N1.7-L1-07). O pedido ao Gemini traz uma tabela: para cada código, como a questão deve ser
// (tipo, dificuldade, letra certa, com ou sem imagem). O receber-lote confere o que voltou contra essa tabela (diferença = AVISO).
// Funções puras, sem gravar arquivo. Testes em ia.test.mjs.
import { distribuicao } from './pedido.mjs';
import { criarRng } from '../geradores/util.mjs';
import { NOME_TIPO } from '../conteudo/descrever-tipos.mjs';

const COM_LETRA = ['multipla_escolha', 'lacuna', 'predicao'];
// Diretriz de 19/12/2026: pelo menos metade das questões de toda habilidade com apoio visual, primeiro nas difíceis
// (cerca de 90%), depois nas médias (~70%); as fáceis completam o que falta (só quando o visual é parte da questão).
const FRACAO_IMAGEM = { dificil: 0.9, media: 0.7 };
const NOME_DIF = { facil: 'fácil', media: 'média', dificil: 'difícil' };

export const codigoQuestao = (habilidade, lote, n) => `${habilidade}-L${lote}-${String(n).padStart(2, '0')}`;

const semente = (texto) => [...texto].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);
const repetir = (contagens) => Object.entries(contagens).flatMap(([k, v]) => Array(v).fill(k));

// Lista de { codigo, tipo, dificuldade, correta, imagem }. correta: letra (A a D), true/false (V ou F) ou null (sem letra).
// A mesma entrada dá sempre a mesma tabela (a ordem é sorteada com semente fixa).
// Quantas questões de cada dificuldade levam imagem: { facil, media, dificil }, somando pelo menos a metade do lote.
export function cotaImagem(dificuldades) {
  const n = Object.values(dificuldades).reduce((a, b) => a + b, 0);
  const media = Math.round((dificuldades.media ?? 0) * FRACAO_IMAGEM.media);
  const dificil = Math.round((dificuldades.dificil ?? 0) * FRACAO_IMAGEM.dificil);
  const facil = Math.min(dificuldades.facil ?? 0, Math.max(0, Math.ceil(n / 2) - media - dificil));
  return { facil, media, dificil };
}

// todasComImagem: o pedido combinado de 21/12/2026 (apoio visual de 50% depois de acrescentar as questões) pede imagem em todas.
export function montarCodigos({ habilidade, quantidade, numero = 1, tiposNovos = false, todasComImagem = false }) {
  const d = distribuicao(quantidade, tiposNovos);
  const rng = criarRng(semente(`${habilidade}-${numero}`));
  const tipos = rng.embaralhar(repetir(d.tipos));
  const dificuldades = rng.embaralhar(repetir(d.dificuldades));
  const letras = rng.embaralhar(repetir(d.letras));
  const vf = rng.embaralhar([...Array(d.verdadeiras).fill(true), ...Array(d.falsas).fill(false)]);
  const cota = todasComImagem ? { ...d.dificuldades } : cotaImagem(d.dificuldades);
  return tipos.map((tipo, i) => ({
    codigo: codigoQuestao(habilidade, numero, i + 1), tipo, dificuldade: dificuldades[i],
    correta: COM_LETRA.includes(tipo) ? letras.shift() : tipo === 'verdadeiro_falso' ? vf.shift() : null,
    imagem: cota[dificuldades[i]]-- > 0,
  }));
}

const textoCorreta = (c) => (c === null ? 'sem letra' : c === true ? 'verdadeira' : c === false ? 'falsa' : c);

// Tabela em Markdown para colar no pedido.
export function tabelaCodigos(specs) {
  const l = ['| Código | Tipo | Dificuldade | Resposta certa | Imagem |', '| :-- | :-- | :-- | :-- | :-- |'];
  specs.forEach((s) => l.push(`| ${s.codigo} | ${NOME_TIPO[s.tipo]} | ${NOME_DIF[s.dificuldade]} | ${textoCorreta(s.correta)} | ${s.imagem ? 'com imagem' : 'sem imagem'} |`));
  return l.join('\n');
}

// Confere a resposta do Gemini contra a tabela do pedido. itens = lista crua (cada um com "codigo").
// Devolve { avisosLote: [texto], avisosPorPos: { pos(1, 2...): [texto] } }. Tudo AVISO: o professor decide.
export function conferirCodigos(specs, itens) {
  const porCodigo = new Map(specs.map((s) => [s.codigo, s]));
  const avisosLote = [], avisosPorPos = {}, vistos = new Map();
  const avisar = (pos, texto) => { (avisosPorPos[pos] ??= []).push(texto); };
  itens.forEach((it, i) => {
    const pos = i + 1, cod = it?.codigo;
    if (!cod) return avisar(pos, 'sem "codigo": não deu para conferir com o pedido');
    if (vistos.has(cod)) avisosLote.push(`código ${cod} repetido (questões #${vistos.get(cod)} e #${pos})`);
    else vistos.set(cod, pos);
    const s = porCodigo.get(cod);
    if (!s) return avisar(pos, `o código ${cod} não estava no pedido`);
    if (it.tipo !== s.tipo) avisar(pos, `o pedido era ${NOME_TIPO[s.tipo]}; veio ${NOME_TIPO[it.tipo] ?? it.tipo}`);
    if (it.dificuldade !== s.dificuldade) avisar(pos, `o pedido era dificuldade ${NOME_DIF[s.dificuldade]}; veio ${NOME_DIF[it.dificuldade] ?? it.dificuldade}`);
    if (s.correta !== null && it.correta !== s.correta) avisar(pos, `o pedido era resposta certa ${textoCorreta(s.correta)}; veio ${textoCorreta(it.correta ?? null)}`);
    if (s.imagem !== Boolean(it.imagem)) avisar(pos, s.imagem ? 'o pedido era com imagem; veio sem' : 'o pedido era sem imagem; veio com');
  });
  specs.filter((s) => !vistos.has(s.codigo)).forEach((s) => avisosLote.push(`faltou o código ${s.codigo} (${NOME_TIPO[s.tipo]}, ${NOME_DIF[s.dificuldade]})`));
  return { avisosLote, avisosPorPos };
}
