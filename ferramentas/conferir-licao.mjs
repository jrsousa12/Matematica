// Confere uma lição em rascunho (formato V6.5) e grava a ficha legível para o professor revisar.
// Uso (na raiz): node ferramentas/conferir-licao.mjs conteudo-2027/rascunho/licao-9N1.5.json
// Saída: FALHA/OK no terminal e materiais/lotes/licao-<id>.md, uma por lição (o [[número]] aparece em **negrito**).
// Aprovada pelo professor, a lição vai para conteudo-2027/licoes/<habilidade>.json e roda publicar-conteudo.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from './conteudo/leitor.mjs';
import { conferirLicao } from './conteudo/regras-licao.mjs';
import { problemasDeTexto, textoSimples } from './conteudo/regras-texto.mjs';
import { validar as validarFigura } from '../app-matematica-9ano/js/figuras/figuras.js';

const arquivo = process.argv[2];
if (!arquivo) { console.log('Uso: node ferramentas/conferir-licao.mjs <arquivo da lição>'); process.exit(1); }
const licoes = JSON.parse(readFileSync(arquivo, 'utf8'));
const habilidades = new Set(JSON.parse(readFileSync(join(RAIZ, 'materiais', 'habilidades.json'), 'utf8')).habilidades.map((h) => h.codigo));

const md = (t) => textoSimples(t ?? '').replace(/\[\[([^\]]+)\]\]/g, '**$1**');
const NOMES = { ideia: 'Ideia', texto: 'Ideia', exemplo: 'Exemplo resolvido', atencao: 'Atenção', guiado: 'Agora é você' };

function fichaMd(l) {
  const linhas = [`# Lição ${l.habilidade}: ${l.titulo}`, '', `Arquivo: \`${arquivo}\`. Números entre ** ** aparecem destacados na cor do bimestre.`, ''];
  l.telas.forEach((t, i) => {
    linhas.push(`## Tela ${i + 1}: ${NOMES[t.tipo] ?? t.tipo}`, '');
    if (t.texto) linhas.push(md(t.texto), '');
    if (t.figura) linhas.push(`*Figura (${t.figura.molde}):* ${t.figura.descricao ?? ''}`, '');
    if (t.tipo === 'exemplo') linhas.push(`**${md(t.titulo)}.** ${md(t.enunciado)}`, '', ...t.passos.map((p, j) => `${j + 1}. ${md(p)}`), '');
    if (t.tipo === 'atencao') linhas.push(`- **Erro comum:** ${md(t.erro)}`, `- **Jeito certo:** ${md(t.certo)}`, '');
    if (t.tipo === 'guiado') {
      const q = t.questao;
      linhas.push(md(q.enunciado), '', `- Resposta: ${q.resposta ?? q.correta}`, `- Dica: ${md(t.dica)}`,
        ...(q.erros_previstos ?? []).map((e) => `- Se responder ${e.resposta}: ${md(e.motivo)}`), '');
    }
  });
  const f = l.ficha ?? {};
  linhas.push('## Ficha-resumo (também é a última tela)', '', ...(f.topicos ?? []).map((t) => `- ${md(t)}`), '',
    `**Exemplo:** ${md(f.exemplo?.enunciado)} = ${md(f.exemplo?.resposta)}`, '', `**Cuidado com:** ${md(f.cuidado)}`, '');
  return linhas.join('\n');
}

let falhas = 0;
for (const l of licoes) {
  const textos = [l.titulo, ...l.telas.flatMap((t) => [t.texto, t.titulo, t.enunciado, t.dica, t.erro, t.certo, ...(t.passos ?? [])]),
    ...(l.ficha?.topicos ?? []), l.ficha?.exemplo?.enunciado, l.ficha?.exemplo?.resposta, l.ficha?.cuidado].filter(Boolean);
  const p = [...conferirLicao(l, { habilidades, validarFigura }), ...problemasDeTexto(textos.join(' '))];
  p.forEach((m) => console.log(`FALHA lição ${l.id}: ${m}`));
  falhas += p.length;
  const saida = join('materiais', 'lotes', `licao-${l.id}.md`);
  writeFileSync(join(RAIZ, saida), fichaMd(l));
  console.log(`${p.length ? 'FALHA' : 'OK   '} lição ${l.id} (${l.telas.length} telas); ficha para revisar em ${saida}`);
}
process.exitCode = falhas ? 1 : 0; // sem process.exit: ele pode cortar o fim da saída quando outro programa a lê
