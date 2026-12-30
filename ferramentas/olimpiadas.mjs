// Questões de olimpíada (B3 e C1): confere conteudo-2027/olimpiadas/ e grava a ficha para o professor revisar.
// Uso (na raiz): node ferramentas/olimpiadas.mjs [obmep|olitef]
//   confere formato, figuras, passos, contas independentes e a montagem dos dois simulados; grava materiais/lotes/olimpiada-<prova>.md.
// Depois de mudar uma questão: rodar de novo, publicar-conteudo, content_version e VERSAO do app.
// Regras: conteudo/regras-olimpiadas.mjs. Contas: calculo/olimpiadas.mjs.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PASTA, RAIZ } from './conteudo/leitor.mjs';
import { lerOlimpiadas, problemasDasOlimpiadas } from './conteudo/regras-olimpiadas.mjs';
import { linhasDaResolucao } from './conteudo/regras-resolucao.mjs';
import { textoSimples } from './conteudo/regras-texto.mjs';
import { CONCEITO } from './calculo/olimpiadas.mjs';
import { PROVAS, SO_TREINO, doTema } from '../app-matematica-9ano/js/motor/olimpiadas.js';
import { desenhar } from '../app-matematica-9ano/js/figuras/figuras.js';

const DIFICULDADE = { facil: 'fácil', media: 'média', dificil: 'difícil' };
const pedida = process.argv[2];
if (pedida && !PROVAS[pedida]) { console.log(`Uso: node ferramentas/olimpiadas.mjs [${Object.keys(PROVAS).join('|')}]`); process.exit(1); }
const lista = lerOlimpiadas(PASTA), problemas = problemasDasOlimpiadas(lista);
problemas.forEach((p) => console.log(`FALHA ${p}`));

function ficha(prova) {
  const nome = `olimpiada-${prova.id}`, md = [`# Questões no estilo da ${prova.nome}`, '',
    `${lista.filter((q) => q.prova === prova.id).length} questões próprias, escritas no estilo da prova (nenhuma é cópia de prova oficial). **Estão só no app de teste. As dos simulados 1 e 2 você revisou em 30/12/2026; as marcadas "só treino" entraram depois e esperam o seu "pode ir" para o app principal.**`,
    'As contas já foram conferidas por outro caminho. O que falta ver é a parte pedagógica: clareza, dificuldade e se as erradas são erros que o aluno comete mesmo.', '',
    '**Mensagem para o Gemini (copiar):**', '',
    `> Sou professor de Matemática do 9º ano. Leia no projeto, no ramo teste, o arquivo \`materiais/lotes/${nome}.md\`. São questões de treino para a ${prova.nome}, nível 2. Em cada uma, confira se o enunciado é claro, se só uma alternativa está certa, se cada motivo explica mesmo aquela alternativa errada, se a solução se entende sem ajuda e se a dificuldade marcada combina. Não reescreva o que está bom. Devolva só uma tabela com: questão, parte, texto atual, texto proposto e motivo.`, ''];
  for (const t of prova.temas) {
    md.push(`## ${t.nome}`, '');
    for (const q of doTema(lista, prova.id, t.id)) {
      md.push(`### ${q.id} · ${DIFICULDADE[q.dificuldade]} · ${q.caderno === SO_TREINO ? 'só treino' : `simulado ${q.caderno}`}`, '', textoSimples(q.enunciado), '');
      if (q.figura) md.push(`Figura: ${desenhar(q.figura).descricao}`, '');
      q.alternativas.forEach((a, i) => { const l = 'ABCDE'[i]; md.push(`- ${l}) ${textoSimples(a)}${l === q.correta ? ' **(certa)**' : ` (${textoSimples(q.explicacao_alternativas[l])})`}`); });
      md.push('', `Acertou: ${textoSimples(q.explicacao_acerto)}`, '', `Errou: ${textoSimples(q.explicacao_erro)}`, '', ...linhasDaResolucao(q.resolucao).map((l) => `- ${l}`), '');
      if (CONCEITO.includes(q.id)) md.push('Resposta de conceito, sem conta: conferir com atenção.', '');
    }
  }
  writeFileSync(join(RAIZ, 'materiais', 'lotes', `${nome}.md`), md.join('\n'));
  console.log(`OK    ${prova.nome}: ficha em materiais/lotes/${nome}.md`);
}

if (!problemas.length) Object.values(PROVAS).filter((p) => !pedida || p.id === pedida).forEach(ficha);
process.exitCode = problemas.length ? 1 : 0;
