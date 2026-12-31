// Ficha de revisão das figuras postas em questões existentes (Markdown legível no celular): antes, depois, figura e gabarito.
import { limparEnunciado } from '../calculo/auto.mjs';
import { NOME_TIPO } from '../conteudo/descrever-tipos.mjs';

const gabarito = (q) => (q.tipo === 'numerica' ? `resposta ${q.resposta}` : q.tipo === 'verdadeiro_falso' ? (q.correta ? 'verdadeiro' : 'falso')
  : `${q.correta}) ${limparEnunciado(q.alternativas[`ABCDE`.indexOf(q.correta)])}`);

export function fichaDasFiguras({ lote, habilidade, data, novas, antes, total, sem, trocar = false }) {
  const cont = (campo) => Object.entries(novas.reduce((o, q) => ({ ...o, [q[campo]]: (o[q[campo]] ?? 0) + 1 }), {})).map(([k, v]) => `${k} ${v}`).join(', ');
  const l = [`# Figuras em questões existentes: revisão (${habilidade}, ${data})`, '',
    trocar ? `**${novas.length} questões** de ${total} ativas trocam a figura que mostrava a resposta por outra que ajuda sem entregar. Nada disto está no app: só entra depois que você aprovar.`
      : `**${novas.length} questões** de ${total} ativas ganham figura (as outras ${total - novas.length} ficam como estão). Nada disto está no app: só entra depois que você aprovar.`,
    trocar ? 'O enunciado, o ID, as alternativas, o gabarito e as explicações **não mudam**; muda só a figura.'
      : 'O ID, as alternativas, o gabarito e as explicações **não mudam**; muda só o enunciado (os dados passam para a figura) e a figura entra.',
    'Responda, por exemplo: "aprovado" ou "aprovado menos 9N2.3_q052 e q080".', '',
    `- Dificuldades: ${cont('dificuldade')}`, `- Tipos: ${cont('tipo')}`, `- Figuras desenhadas em \`materiais/lotes/${lote}/<id>.svg\``, ''];
  l.push('## Questões', '');
  for (const q of novas) {
    const a = antes.find((x) => x.id === q.id);
    const { titulo, cabecalho, linhas } = q.figura.dados;
    const corpo = cabecalho   // tabela: mostra as linhas; outro molde (ex.: retângulo): a descrição da figura
      ? [`| ${cabecalho.join(' | ')} |`, `| ${cabecalho.map(() => '---').join(' | ')} |`, ...linhas.map((r) => `| ${r.join(' | ')} |`)] : [q.figura.descricao];
    l.push(`### ${q.id} · ${NOME_TIPO[q.tipo]} · ${q.dificuldade}`, '', ...(trocar ? [`**Enunciado:** ${limparEnunciado(q.enunciado)}`] : [`**Antes:** ${limparEnunciado(a.enunciado)}`, '', `**Agora:** ${limparEnunciado(q.enunciado)}`]), '',
      `Figura${trocar ? ' nova' : ''} (\`${q.figura.molde}\`, arquivo \`${lote}/${q.id}.svg\`): ${titulo ? `**${titulo}**` : ''}`, '', ...corpo, '',
      `Gabarito (não muda): ${gabarito(q)}`, '');
  }
  if (sem.length) l.push('## Ficaram sem figura (nenhuma regra serve)', '', ...sem.map((id) => `- ${id}`), '');
  return l.join('\n');
}
