// Portão de cobertura: compara a medição de agora com a base guardada (base.json). Funções puras.
// Regras (combinadas com o professor em 17/12/2026, materiais/testes/mapa-dos-testes.md, etapa 1):
//  - arquivo de código novo (fora da base) que nenhum teste executa: FALHA;
//  - pasta que perdeu mais de QUEDA_MAXIMA pontos em relação à base: AVISO;
//  - arquivo que tinha teste na base e agora nenhum teste executa: AVISO.
// Sem medição de ponta a ponta, compara só a parte dos unitários (telas não entram na queda).
import { somarGrupos } from './relatorio.mjs';

export const QUEDA_MAXIMA = 3;
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 100);
const eTela = (arquivo) => /\/js\/ui\//.test(arquivo) || /-9ano\/js\/[^/]+\.js$/.test(arquivo);

// arquivos: saída de medirArquivos; base: { arquivos: { caminho: { u, t } }, grupos: { nome: { u, t } } }.
export function conferirPortao(arquivos, base, { temE2e = false } = {}) {
  const achados = [];
  const naBase = base?.arquivos || {};
  for (const a of arquivos) {
    if (!a.total.linhas) continue;
    const antes = naBase[a.arquivo];
    const agora = temE2e ? a.total.cobertas : a.unit.cobertas;
    if (!antes) {
      if (a.total.cobertas > 0) continue;
      const dica = eTela(a.arquivo) && !temE2e
        ? 'é tela: crie ou amplie um teste de ponta a ponta e rode "node ferramentas/cobertura/medir.mjs --e2e"'
        : 'crie um teste que execute este arquivo';
      achados.push({ nivel: 'FALHA', msg: `arquivo novo sem teste: ${a.arquivo} (${dica})` });
    } else if (agora === 0 && (temE2e ? antes.t : antes.u) > 0) {
      achados.push({ nivel: 'AVISO', msg: `${a.arquivo} tinha teste (${temE2e ? antes.t : antes.u}%) e agora nenhum teste o executa` });
    }
  }
  for (const g of somarGrupos(arquivos)) {
    const ref = base?.grupos?.[g.grupo];
    if (!ref) continue;
    const agora = pct(temE2e ? g.total : g.unit, g.linhas);
    const antes = temE2e ? ref.t : ref.u;
    if (antes - agora > QUEDA_MAXIMA) achados.push({ nivel: 'AVISO', msg: `cobertura de ${g.grupo} caiu de ${antes}% para ${agora}%` });
  }
  return achados;
}

// Monta a base a partir de uma medição completa (unitários + ponta a ponta).
export function montarBase(arquivos, data) {
  const base = { gerado: data, arquivos: {}, grupos: {} };
  for (const a of arquivos) base.arquivos[a.arquivo] = { u: a.unit.pct, t: a.total.pct };
  for (const g of somarGrupos(arquivos)) base.grupos[g.grupo] = { u: pct(g.unit, g.linhas), t: pct(g.total, g.linhas) };
  return base;
}

// Regra dos 100% (pedido do professor, 17/12/2026): antes do main, toda linha de código precisa rodar em algum teste.
// Devolve os arquivos que ainda têm linha sem teste, do maior buraco para o menor, e o total.
export function faltasParaCem(arquivos) {
  const faltando = arquivos
    .filter((a) => a.total.cobertas < a.total.linhas)
    .map((a) => ({ arquivo: a.arquivo, linhas: a.total.linhas - a.total.cobertas, faltam: a.total.faltam }))
    .sort((x, y) => y.linhas - x.linhas || x.arquivo.localeCompare(y.arquivo));
  const linhas = arquivos.reduce((s, a) => s + a.total.linhas, 0);
  const cobertas = arquivos.reduce((s, a) => s + a.total.cobertas, 0);
  return { faltando, linhas, cobertas, semTeste: linhas - cobertas };
}
