// Lacunas da cobertura: mostra, arquivo por arquivo, as linhas de código que nenhum teste executa,
// com o texto de cada linha, para desenhar o teste que falta (regra dos 100%, CLAUDE.md).
// Uso (na raiz do repositório, depois de "node ferramentas/cobertura/medir.mjs --e2e"):
//   node ferramentas/cobertura/lacunas.mjs                 todos os arquivos com lacuna
//   node ferramentas/cobertura/lacunas.mjs js/ui/perfil    só os arquivos cujo caminho contém o texto
// O antes-do-main.mjs e o medir.mjs gravam a lista inteira em ferramentas/saida/cobertura/lacunas.md.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const MAX_TRECHO = 120; // caracteres de cada linha mostrada

// "3-5 9" -> [3,4,5,9]
export function numerosDe(faixas) {
  return (faixas || '').split(' ').filter(Boolean).flatMap((f) => {
    const [a, b = a] = f.split('-').map(Number);
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  });
}

// arquivos: saída de medirArquivos. Arquivo sem nenhuma linha executada aparece só com o tamanho.
export function montarLacunas(arquivos, { raiz, data = '', filtro = '', lerFonte = (c) => readFileSync(c, 'utf8') } = {}) {
  const comLacuna = arquivos
    .filter((a) => a.total.cobertas < a.total.linhas && a.arquivo.includes(filtro))
    .sort((x, y) => (y.total.linhas - y.total.cobertas) - (x.total.linhas - x.total.cobertas) || x.arquivo.localeCompare(y.arquivo));
  const soma = comLacuna.reduce((s, a) => s + a.total.linhas - a.total.cobertas, 0);
  const partes = [
    '# Lacunas da cobertura (linhas que nenhum teste executa)',
    '',
    `${data ? `Medido em ${data}. ` : ''}${soma} linha(s) em ${comLacuna.length} arquivo(s)${filtro ? ` (filtro: ${filtro})` : ''}. Meta: 0 (regra dos 100%).`,
    '',
  ];
  if (!comLacuna.length) partes.push('Nenhuma lacuna: 100% do código é executado pelos testes.', '');
  for (const a of comLacuna) {
    const falta = a.total.linhas - a.total.cobertas;
    if (a.total.cobertas === 0) {
      partes.push(`## ${a.arquivo}: arquivo inteiro sem teste (${falta} linhas)`, '');
      continue;
    }
    partes.push(`## ${a.arquivo}: ${falta} linha(s), ${a.total.pct}% executado`, '', '```');
    const texto = lerFonte(join(raiz, a.arquivo)).split('\n');
    for (const n of numerosDe(a.total.faltam)) partes.push(`${String(n).padStart(4)} | ${(texto[n - 1] || '').trim().slice(0, MAX_TRECHO)}`);
    partes.push('```', '');
  }
  return partes.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { RAIZ, SAIDA } = await import('./medicao.mjs');
  const arq = join(SAIDA, 'relatorio.json');
  if (!existsSync(arq)) {
    console.log('Sem medição: rode antes "node ferramentas/cobertura/medir.mjs --e2e".');
    process.exitCode = 1;
  } else {
    console.log(montarLacunas(JSON.parse(readFileSync(arq, 'utf8')), { raiz: RAIZ, filtro: process.argv[2] || '' }));
  }
}
