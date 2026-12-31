// Motor de figuras e explicações: ponto de entrada (o app e as ferramentas usam só este arquivo).
// Uma figura é um objeto { molde, dados, descricao?, animar? }. A questão guarda só os dados; o desenho sai daqui.
// Guia completo (ordem de decisão, como criar um molde novo): ferramentas/figuras/LEIA.md.
import { svg } from './pecas.js';
import { MOLDES as NUMEROS } from './moldes-numeros.js';
import { MOLDES as GRAFICOS } from './moldes-graficos.js';
import { MOLDES as TABELA } from './moldes-tabela.js';
import { MOLDES as GEOMETRIA } from './moldes-geometria.js';
import { MOLDES as RETAS } from './moldes-retas.js';
import { MOLDES as SEMELHANCA } from './moldes-semelhanca.js';
import { MOLDES as PLANO } from './moldes-plano.js';
import { MOLDES as SOLIDOS } from './moldes-solidos.js';
import { MOLDES as PLANIFICACAO } from './moldes-planificacao.js';
import { MOLDES as ALGEBRA } from './moldes-algebra.js';
import { MOLDES as EXPLICACAO } from './moldes-explicacao.js';
import { MOLDES as SORTEIO } from './moldes-sorteio.js';
import { MOLDES as RAIZES } from './moldes-raizes.js';

// Grupo de cada arquivo de moldes (usado no catálogo).
export const GRUPOS = [
  ['Números', NUMEROS], ['Radiciação', RAIZES], ['Estatística: gráficos', GRAFICOS], ['Estatística: tabelas', TABELA], ['Probabilidade: sorteio', SORTEIO], ['Geometria: figuras planas', GEOMETRIA],
  ['Geometria: retas e circunferência', RETAS], ['Geometria: Pitágoras e semelhança', SEMELHANCA], ['Plano cartesiano e malha', PLANO],
  ['Sólidos', SOLIDOS], ['Planificações', PLANIFICACAO], ['Álgebra', ALGEBRA], ['Explicações', EXPLICACAO],
];
export const MOLDES = Object.assign({}, ...GRUPOS.map(([, g]) => g));

const ctx = { corpoDe: (fig) => MOLDES[fig.molde].desenhar(fig.dados, ctx), validar: (fig) => validar(fig) };

// Lista de problemas da figura (vazia = pode desenhar). Mensagens em português, para o relatório do professor.
export function validar(fig) {
  if (!fig || typeof fig !== 'object') return ['a figura precisa ser um objeto { "molde": ..., "dados": ... }'];
  const m = MOLDES[fig.molde];
  if (!m) return [`o molde "${fig.molde}" não existe (veja ferramentas/figuras/FIGURAS.md)`];
  if (!fig.dados || typeof fig.dados !== 'object' || Array.isArray(fig.dados)) return ['"dados" precisa ser um objeto { ... }'];
  if (fig.descricao !== undefined && (typeof fig.descricao !== 'string' || fig.descricao.length > 400)) return ['"descricao" precisa ser um texto de até 400 caracteres'];
  const conhecidos = Object.keys(m.campos), estranhos = Object.keys(fig.dados).filter((k) => !conhecidos.includes(k));
  if (estranhos.length) return [`campo(s) desconhecido(s) no molde "${fig.molde}": ${estranhos.join(', ')} (aceitos: ${conhecidos.join(', ')})`];
  try {
    return m.conferir(fig.dados, ctx);
  } catch (e) {
    return [`erro ao conferir os dados: ${e.message}`];
  }
}

// Desenha a figura. Devolve { svg, descricao, erros }; com erro, o svg vem vazio (o app mostra só o texto).
export function desenhar(fig, opcoes = {}) {
  const erros = validar(fig);
  if (erros.length) return { svg: '', descricao: fig?.descricao ?? '', erros };
  const m = MOLDES[fig.molde], descricao = fig.descricao ?? m.descrever(fig.dados);
  try {
    const { larg, alt, corpo } = m.desenhar(fig.dados, ctx);
    return { svg: svg(larg, alt, corpo, { descricao, animado: opcoes.animado ?? fig.animar ?? false }), descricao, erros: [] };
  } catch (e) {
    return { svg: '', descricao, erros: [`erro ao desenhar: ${e.message}`] };
  }
}

// Contas feitas a partir dos dados (área, vértices, comprimento...). Servem para conferir o gabarito; o aluno não vê.
export function calcular(fig) {
  if (validar(fig).length) return [];
  return MOLDES[fig.molde].calcular?.(fig.dados) ?? [];
}
