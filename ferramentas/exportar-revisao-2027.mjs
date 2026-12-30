// Gera materiais/revisao-conteudo-2027.md: o conteúdo 2027 (conteudo-2027/) por bimestre e habilidade, com caixas para o professor.
// Uso (na raiz): node ferramentas/exportar-revisao-2027.mjs   (lê pelo leitor único; a ficha antiga, por bloco, é a do exportar-revisao.mjs)
// O conferir-versoes.mjs confere se as duas fichas estão em dia.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lerConteudo, RAIZ } from './conteudo/leitor.mjs';
import { textoSimples as limpa } from './conteudo/regras-texto.mjs';

export const FICHA_2027 = join(RAIZ, 'materiais', 'revisao-conteudo-2027.md');
const DIF = { facil: 'fácil', media: 'média', dificil: 'difícil' };
import { linhasDaResolucao } from './conteudo/regras-resolucao.mjs';
import { NOME_TIPO as TIPO, COMO_MULTIPLA, linhasTipoNovo } from './conteudo/descrever-tipos.mjs';

function licao(l, L) {
  L.push(`### Lição ${l.id}: ${limpa(l.titulo)}${l.provisoria ? ' (provisória)' : ''}`, '', '- [ ] Lição revisada', '');
  for (const t of l.telas) {
    if (t.tipo === 'texto') L.push(limpa(t.texto) + (t.figura ? ` [figura: ${t.figura.molde}]` : ''), '');
    else if (t.tipo === 'exemplo') L.push(`**${limpa(t.titulo ?? 'Exemplo')}**`, '', limpa(t.enunciado), '', ...t.passos.map((s) => `- ${limpa(s)}`), '');
    else if (t.tipo === 'guiado') L.push(`**Exercício guiado:** ${limpa(t.questao.enunciado)} (dica: ${limpa(t.dica)})`, '');
  }
  if (l.ficha?.length) L.push('**Ficha-resumo**', '', ...l.ficha.map((f) => `- ${limpa(f)}`), '');
  L.push('Obs.: ____________________', '');
}

function questao(q, L) {
  const marcas = [TIPO[q.tipo], DIF[q.dificuldade], q.contextualizada && 'contextualizada', q.uso === 'diagnostica' && 'diagnóstica',
    q.ativa === false && 'INATIVA', `fonte: ${q.fonte?.tipo}`].filter(Boolean).join(', ');
  L.push(`- [ ] **${q.id}** (${marcas}) ${limpa(q.enunciado)}`);
  if (q.figura) L.push(`    - Figura: ${q.figura.molde}${q.figura.descricao ? ` (${limpa(q.figura.descricao)})` : ''}`);
  if (COMO_MULTIPLA.includes(q.tipo)) {
    q.alternativas.forEach((a, i) => {
      const l = 'ABCDE'[i], m = q.explicacao_alternativas?.[l];
      L.push(`    - ${l}) ${limpa(a)}${l === q.correta ? '  **(correta)**' : m ? ` (por que está errada: ${limpa(m)})` : ''}`);
    });
  } else if (q.tipo === 'numerica') {
    L.push(`    - Resposta: **${q.resposta}**${q.forma ? ` (forma pedida: ${q.forma})` : ''}`);
    (q.erros_previstos ?? []).forEach((e) => L.push(`    - Erro previsto ${e.resposta}: ${limpa(e.motivo)}`));
  } else if (q.tipo === 'verdadeiro_falso') {
    L.push(`    - Gabarito: **${q.correta ? 'verdadeiro' : 'falso'}**`);
  } else linhasTipoNovo(q, limpa).forEach((x) => L.push(`    - ${x}`));
  L.push(`    - Acerto: ${limpa(q.explicacao_acerto)}`, `    - Erro: ${limpa(q.explicacao_erro)}`, ...linhasDaResolucao(q.resolucao).map((x) => `    - ${x}`), '    - Obs.: ____________________', '');
}

export function gerarFicha2027() {
  const c = lerConteudo();
  const habs = [...c.indice.habilidades].sort((a, b) => a.bimestre - b.bimestre || a.ordem - b.ordem);
  const L = ['# Revisão do conteúdo 2027, por habilidade (professor-autor)', '',
    `Versão do conteúdo: ${c.indice.content_version}. Gerada por \`node ferramentas/exportar-revisao-2027.mjs\`; não editar à mão.`,
    'Marque `[x]` quando revisar e anote correções na linha "Obs.". Só aparecem as habilidades que já têm questões ou lição.', ''];
  let bim = 0, nh = 0;
  for (const h of habs) {
    const qs = c.questoes.filter((q) => q.habilidade === h.codigo), ls = c.licoes.filter((l) => l.habilidade === h.codigo);
    if (!qs.length && !ls.length) continue;
    if (h.bimestre !== bim) { bim = h.bimestre; L.push(`## ${bim}º bimestre`, ''); }
    nh++;
    const conta = (d) => qs.filter((q) => q.dificuldade === d).length;
    L.push(`### ${h.codigo}: ${h.titulo}`, '', `${qs.length} questões (${conta('facil')} fáceis, ${conta('media')} médias, ${conta('dificil')} difíceis), ${ls.length} lição(ões).`, '');
    ls.forEach((l) => licao(l, L));
    if (qs.length) L.push('#### Questões', '');
    qs.forEach((q) => questao(q, L));
  }
  return { texto: L.join('\n'), habilidades: nh, questoes: c.questoes.length, licoes: c.licoes.length };
}

if (process.argv[1]?.endsWith('exportar-revisao-2027.mjs')) {
  const f = gerarFicha2027();
  writeFileSync(FICHA_2027, f.texto);
  console.log(`OK materiais/revisao-conteudo-2027.md: ${f.habilidades} habilidades, ${f.licoes} lições, ${f.questoes} questões`);
}
