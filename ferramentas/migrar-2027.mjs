// Motor de migração: copia as 150 questões e as 10 lições de app-matematica-9ano/js/data/ para conteudo-2027/ (Fase 1, parte 1c).
// Uso (na raiz): node ferramentas/migrar-2027.mjs          grava os arquivos
//                node ferramentas/migrar-2027.mjs --teste  só confere e mostra o resumo, sem gravar
// Encaixe questão -> habilidade: materiais/encaixe-questoes.md (validado). Lição de cada bloco: LICAO_DO_BLOCO em conteudo/migracao.mjs.
// Pode rodar de novo quando o conteúdo antigo mudar: as questões e lições antigas são substituídas e as novas (9N1.5_q001...) ficam.
// O app antigo não muda: continua lendo js/data/. Depois de rodar, conferir com: node ferramentas/conferir-estrutura-2027.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, PASTA } from './conteudo/leitor.mjs';
import { lerEncaixe, converterQuestao, converterLicao, juntar } from './conteudo/migracao.mjs';

const soTeste = process.argv.includes('--teste');
const DADOS = join(RAIZ, 'app-matematica-9ano', 'js', 'data');
const lerJson = (c) => JSON.parse(readFileSync(c, 'utf8'));
// blocos.json lista os lotes ("lote1"...); cada lote tem questoes-loteN.json e licoes-loteN.json.
const LOTES = lerJson(join(DADOS, 'blocos.json')).lotes;
const lerLotes = (prefixo) => LOTES.flatMap((l) => lerJson(join(DADOS, `${prefixo}-${l}.json`)));

const encaixe = lerEncaixe(readFileSync(join(RAIZ, 'materiais', 'encaixe-questoes.md'), 'utf8'));
const antigas = lerLotes('questoes');
const licoes = lerLotes('licoes');

// Toda questão antiga precisa ter habilidade, e todo ID do encaixe precisa existir.
const semHabilidade = antigas.filter((q) => !encaixe.has(q.id)).map((q) => q.id);
const fantasmas = [...encaixe.keys()].filter((id) => !antigas.some((q) => q.id === id));
if (semHabilidade.length || fantasmas.length) {
  if (semHabilidade.length) console.log(`FALHA sem habilidade no encaixe: ${semHabilidade.join(', ')}`);
  if (fantasmas.length) console.log(`FALHA no encaixe, mas não existem no app: ${fantasmas.join(', ')}`);
  process.exit(1);
}

// Agrupa por habilidade (um arquivo por habilidade) e junta com o que já existe na pasta nova.
function gravarGrupos(sub, itens, antiga) {
  const grupos = new Map();
  itens.forEach(([hab, item]) => { if (!grupos.has(hab)) grupos.set(hab, []); grupos.get(hab).push(item); });
  const dir = join(PASTA, sub);
  if (!soTeste) mkdirSync(dir, { recursive: true });
  const resumo = [];
  for (const [hab, migradas] of [...grupos].sort()) {
    const caminho = join(dir, `${hab}.json`);
    const existentes = existsSync(caminho) ? lerJson(caminho) : [];
    const final = juntar(migradas, Array.isArray(existentes) ? existentes : [existentes], antiga);
    if (!soTeste) writeFileSync(caminho, `${JSON.stringify(final, null, 2)}\n`);
    resumo.push(`${hab} ${migradas.length}${final.length > migradas.length ? ` (+${final.length - migradas.length} nova)` : ''}`);
  }
  return resumo.join(', ');
}

const rQ = gravarGrupos('questoes', antigas.map((q) => [encaixe.get(q.id), converterQuestao(q, encaixe.get(q.id))]), /^b\d{2}_q\d{2}$/);
const rL = gravarGrupos('licoes', licoes.map((l) => { const n = converterLicao(l); return [n.habilidade, n]; }), /^b\d{2}$/);
console.log(`${soTeste ? 'TESTE (nada gravado)' : 'OK'}  ${antigas.length} questões: ${rQ}`);
console.log(`${soTeste ? 'TESTE (nada gravado)' : 'OK'}  ${licoes.length} lições: ${rL}`);
