// Registra um lote de questões (de qualquer origem: IA, gerador por variação ou professor) como RASCUNHO:
// confere cada questão, grava conteudo-2027/rascunho/<lote>.json (o app e o painel não leem esta pasta) e a ficha
// materiais/lotes/<lote>.md. Nada entra no banco antes do aprovar-lote.mjs. Usado por receber-lote, gerar-variacoes e converter-professor.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, PASTA, RAIZ } from '../conteudo/leitor.mjs';
import { chaveQuestao } from '../conteudo/regras-imagem.mjs';
import { processarLote } from '../ia/receber.mjs';
import { fichaDoLote } from '../ia/ficha.mjs';
import { limparEnunciado } from '../calculo/auto.mjs';
import { gravarImagens } from '../imagens/receber-imagens.mjs';

export const PASTA_RASCUNHO = join(PASTA, 'rascunho');
export const PASTA_FICHAS = join(RAIZ, 'materiais', 'lotes');

export function dataLocal(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Questões em rascunho (de todos os lotes, menos "exceto"), cada uma com o nome do lote em "lote".
// licao-*.json (lições), passos-*.json (passo a passo) e abertas-*.json (atividades abertas) não são lotes de questões: ficam de fora.
export function lerRascunhos(exceto) {
  if (!existsSync(PASTA_RASCUNHO)) return [];
  return readdirSync(PASTA_RASCUNHO).filter((f) => f.endsWith('.json') && !/^(licao|passos|abertas)-/.test(f) && f !== `${exceto}.json`)
    .flatMap((f) => JSON.parse(readFileSync(join(PASTA_RASCUNHO, f), 'utf8')).map((q) => ({ ...q, lote: f.slice(0, -5) })));
}

const chave = chaveQuestao;
const limiteVariacao = 0.5;   // regra 3 do plano: no máximo metade da habilidade vinda de variação (AVISO, o professor decide)

// itens: lista crua. Opções: habilidade, lote, origem (texto da ficha), fontePadrao, avisosExtracao.
// Questões com imagem (Fase 6): "externo" = { problemasPorPos, avisosPorPos, avisosLote, imagens (Map posição -> Buffer), info } do receber-lote.
// Devolve o resultado do processarLote (aceitas, recusadas, avisos, avisosLote, codigos).
export function registrarLote({ itens, habilidade, lote, origem, fontePadrao, avisosExtracao = [], externo = {} }) {
  const c = lerConteudo();
  const data = dataLocal();
  const todas = [...c.questoes, ...lerRascunhos(lote)];
  const r = processarLote(itens, {
    habilidade, lote, data, fontePadrao,
    idsExistentes: todas.map((q) => q.id),
    enunciadosExistentes: todas.map(chave),
    habilidades: new Set(c.matriz.map((h) => h.codigo)),
    problemasPorPos: externo.problemasPorPos, avisosPorPos: externo.avisosPorPos,
  });
  r.avisosLote.push(...(externo.avisosLote ?? []));
  const info = externo.imagens ? gravarImagens(join(PASTA_RASCUNHO, 'imagens', lote), r.aceitas, r.posAceitas, externo.imagens, externo.info) : {};
  const daHab = todas.filter((q) => q.habilidade === habilidade);
  const variacoes = [...daHab, ...r.aceitas].filter((q) => q.fonte?.tipo === 'variacao').length;
  const total = daHab.length + r.aceitas.length;
  if (total && variacoes / total > limiteVariacao) {
    r.avisosLote.push(`${habilidade}: ${variacoes} de ${total} questões viriam de variação (mais da metade); o resto deve vir de outra IA, do professor ou de itens públicos`);
  }
  mkdirSync(PASTA_RASCUNHO, { recursive: true });
  mkdirSync(PASTA_FICHAS, { recursive: true });
  writeFileSync(join(PASTA_RASCUNHO, `${lote}.json`), JSON.stringify(r.aceitas, null, 2) + '\n');
  writeFileSync(join(PASTA_FICHAS, `${lote}.md`), fichaDoLote({ lote, habilidade, data, origem, total: itens.length, avisosExtracao, limpar: limparEnunciado, ...r,
    imagens: { info, conferencia: {}, caminho: `../../conteudo-2027/rascunho/imagens/${lote}` } }));
  console.log(`Lote ${lote}: ${r.aceitas.length} aceitas, ${r.recusadas.length} recusadas, de ${itens.length}.`);
  avisosExtracao.forEach((a) => console.log(`AVISO ${a}`));
  r.recusadas.forEach((x) => console.log(`RECUSADA #${x.pos}${x.codigo ? ` (${x.codigo})` : ''}: ${x.problemas.join('; ')}`));
  r.avisosLote.forEach((a) => console.log(`AVISO ${a}`));
  console.log(`Rascunho: conteudo-2027/rascunho/${lote}.json  |  Ficha para revisar: materiais/lotes/${lote}.md`);
  return r;
}
