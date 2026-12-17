// Monta o relatório de cobertura (texto em Markdown e resumo para a tela). Função pura.

export function grupoDe(arquivo) {
  const partes = arquivo.split('/');
  if (partes[0] === 'ferramentas') return partes.length > 2 ? `ferramentas/${partes[1]}` : 'ferramentas (raiz)';
  const area = partes[0].startsWith('app') ? 'app' : 'painel';
  return partes.length > 3 ? `${area}/${partes[2]}` : `${area} (raiz)`;
}

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 100);

export function somarGrupos(arquivos) {
  const grupos = new Map();
  for (const a of arquivos) {
    const g = grupoDe(a.arquivo);
    if (!grupos.has(g)) grupos.set(g, { grupo: g, arquivos: 0, linhas: 0, total: 0, unit: 0, e2e: 0, zerados: 0 });
    const s = grupos.get(g);
    s.arquivos++; s.linhas += a.total.linhas;
    s.total += a.total.cobertas; s.unit += a.unit.cobertas; s.e2e += a.e2e.cobertas;
    if (a.total.cobertas === 0 && a.total.linhas > 0) s.zerados++;
  }
  return [...grupos.values()].sort((x, y) => x.grupo.localeCompare(y.grupo));
}

export function montarRelatorio(arquivos, { temE2e = false, falhasE2e = [], data = '' } = {}) {
  const grupos = somarGrupos(arquivos);
  const soma = grupos.reduce((s, g) => ({ linhas: s.linhas + g.linhas, total: s.total + g.total, unit: s.unit + g.unit, e2e: s.e2e + g.e2e }), { linhas: 0, total: 0, unit: 0, e2e: 0 });
  const zerados = arquivos.filter((a) => a.total.linhas > 0 && a.total.cobertas === 0).sort((a, b) => b.total.linhas - a.total.linhas);
  const fracos = arquivos.filter((a) => a.total.cobertas > 0 && a.total.pct < 50).sort((a, b) => a.total.pct - b.total.pct);
  const linhaGrupo = (g) => `| ${g.grupo} | ${g.arquivos} | ${g.linhas} | **${pct(g.total, g.linhas)}%** | ${pct(g.unit, g.linhas)}% | ${temE2e ? pct(g.e2e, g.linhas) + '%' : '-'} | ${g.zerados} |`;
  const texto = [
    '# Cobertura dos testes automatizados',
    '',
    `Medido em ${data}. Gerado por \`node ferramentas/cobertura/medir.mjs${temE2e ? ' --e2e' : ''}\`. "Linhas" são linhas de código (sem vazias e sem comentários).`,
    temE2e ? '' : '\n**Sem medição dos testes de ponta a ponta:** rode com `--e2e` para incluir as telas.',
    falhasE2e.length ? `\n**Testes de ponta a ponta que falharam nesta medição:** ${falhasE2e.join(', ')}` : '',
    '',
    `**Total: ${pct(soma.total, soma.linhas)}% das ${soma.linhas} linhas** (unitários ${pct(soma.unit, soma.linhas)}%, ponta a ponta ${temE2e ? pct(soma.e2e, soma.linhas) + '%' : '-'}).`,
    '',
    '| Pasta | Arquivos | Linhas | Total | Unitários | Ponta a ponta | Arquivos sem teste |',
    '| :--- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...grupos.map(linhaGrupo),
    '',
    `## Arquivos que nenhum teste executa (${zerados.length})`,
    '',
    ...zerados.map((a) => `- \`${a.arquivo}\` (${a.total.linhas} linhas)`),
    '',
    `## Arquivos com menos de 50% (${fracos.length})`,
    '',
    '| Arquivo | Total | Linhas que não rodam |',
    '| :--- | ---: | :--- |',
    ...fracos.map((a) => `| \`${a.arquivo}\` | ${a.total.pct}% | ${a.total.faltam.split(' ').slice(0, 8).join(' ')}${a.total.faltam.split(' ').length > 8 ? ' ...' : ''} |`),
    '',
  ].join('\n');
  const tela = [
    `Cobertura total: ${pct(soma.total, soma.linhas)}% de ${soma.linhas} linhas (unitários ${pct(soma.unit, soma.linhas)}%, ponta a ponta ${temE2e ? pct(soma.e2e, soma.linhas) + '%' : 'não medido'})`,
    ...grupos.map((g) => `  ${g.grupo.padEnd(24)} ${String(pct(g.total, g.linhas)).padStart(3)}%  (${g.zerados} de ${g.arquivos} arquivos sem teste)`),
    `Relatório: ferramentas/saida/cobertura/relatorio.md`,
  ].join('\n');
  return { texto, tela };
}
