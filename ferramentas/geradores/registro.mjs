// Lista os modelos de variação (cada arquivo de modelos/ exporta uma lista) e a ficha de amostra de um modelo.
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerarQuestoes } from './motor.mjs';
import { fichaDoLote } from '../ia/ficha.mjs';
import { limparEnunciado } from '../calculo/auto.mjs';

const PASTA = join(dirname(fileURLToPath(import.meta.url)), 'modelos');

export async function carregarModelos() {
  const todos = [];
  for (const f of readdirSync(PASTA).filter((n) => n.endsWith('.mjs')).sort()) {
    todos.push(...(await import(join(PASTA, f))).default);
  }
  const nomes = todos.map((m) => m.nome);
  const repetido = nomes.find((n, i) => nomes.indexOf(n) !== i);
  if (repetido) throw new Error(`dois modelos com o nome ${repetido}`);
  return todos;
}

// Ficha do modelo para o professor aprovar o MODELO (a regra, os erros previstos e 5 exemplos sorteados).
export function fichaDoModelo(modelo) {
  const { itens } = gerarQuestoes(modelo, 5, 1);
  const corpo = fichaDoLote({
    lote: modelo.nome, habilidade: modelo.habilidade, data: '', origem: 'Exemplos sorteados do modelo', total: itens.length, avisosExtracao: [],
    aceitas: itens.map((q, i) => ({ ...q, id: `exemplo ${i + 1}`, habilidade: modelo.habilidade })), recusadas: [], avisos: {}, avisosLote: [], limpar: limparEnunciado,
  }).split('## Questões aceitas')[1];
  return [`# Modelo de variação: ${modelo.nome}`, '',
    `- **Habilidade:** ${modelo.habilidade}  |  **Tipo:** ${modelo.tipo}  |  **Dificuldade:** ${modelo.dificuldade}${modelo.contextualizada ? '  |  contextualizada' : ''}`,
    `- **Regra:** ${modelo.descricao}`, '',
    'Responda "modelo aprovado" ou diga o que mudar (enunciado, erro previsto ou dificuldade). Aprovado o modelo, os lotes dele só passam pelos conferidores.',
    '', '## Cinco exemplos sorteados (cada alternativa errada mostra o erro que ela representa)', corpo].join('\n');
}
