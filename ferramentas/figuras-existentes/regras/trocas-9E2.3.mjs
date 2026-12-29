// 9E2.3 (etapas da pesquisa): saem as tabelas que diziam a etapa ou a consequência pedida.
import { trocasManuais, paraPreencher, tab } from './util.mjs';

const TROCAS = {
  '9E2.3_q055': tab('Etapas da pesquisa', ['Ordem', 'Etapa'], [['1ª', 'Definir a pergunta'], ['2ª', 'Coletar os dados'], ['3ª', 'Organizar em tabelas'], ['4ª', 'Analisar'], ['Última', '?']], 'Tabela das etapas: 1ª definir a pergunta, 2ª coletar os dados, 3ª organizar em tabelas, 4ª analisar; falta a última.'),
  '9E2.3_q058': paraPreencher('Qual vem primeiro?', ['Etapa', 'Ordem'], [['Coletar os dados'], ['Definir as perguntas']], 'Tabela para preencher: a ordem das etapas coletar os dados e definir as perguntas.'),
  '9E2.3_q080': tab('O que o grupo fez', ['Etapa', 'Fez?'], [['Coletar os dados', 'Sim'], ['Tabular os dados', 'Não'], ['Desenhar o gráfico', 'Sim']], 'Tabela do projeto: coletar os dados, sim; tabular os dados, não; desenhar o gráfico, sim.'),
};
export const gerarAjustes = (questoes) => trocasManuais(questoes, TROCAS);
