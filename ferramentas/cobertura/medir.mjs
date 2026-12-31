// Mede até onde os testes automatizados chegam no código (cobertura de linhas).
// Uso (na raiz do repositório):
//   node ferramentas/cobertura/medir.mjs              unitários + a última medição de ponta a ponta, se houver
//   node ferramentas/cobertura/medir.mjs --e2e        também roda TODOS os testes de ponta a ponta (~20 min, 3 de cada vez)
//   node ferramentas/cobertura/medir.mjs --e2e e2e-loja.mjs e2e-aluno.mjs   só esses (os outros ficam como estavam)
//   node ferramentas/cobertura/medir.mjs --so-relatorio   só refaz o relatório com as medições guardadas
//   ... --gravar-base   grava a medição como nova base do portão (ferramentas/cobertura/base.json; exige ponta a ponta)
// Saída: ferramentas/saida/cobertura/relatorio.md, relatorio.json e lacunas.md (linhas sem teste; fora do git).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, SAIDA, rodarUnitarios, rodarPontaAPonta, lerMedicoes, medirArquivos } from './medicao.mjs';
import { montarRelatorio } from './relatorio.mjs';
import { montarBase } from './portao.mjs';
import { montarLacunas } from './lacunas.mjs';

const args = process.argv.slice(2);
const escolhidos = args.filter((a) => a.endsWith('.mjs'));

if (!args.includes('--so-relatorio')) {
  rodarUnitarios();
  if (args.includes('--e2e')) await rodarPontaAPonta(escolhidos);
}
const temE2e = existsSync(join(SAIDA, 'e2e'));
const arquivos = medirArquivos(lerMedicoes());
const arqFalhas = join(SAIDA, 'e2e', 'falhas.txt');
const falhasE2e = existsSync(arqFalhas) ? readFileSync(arqFalhas, 'utf8').split('\n').filter(Boolean) : [];
const data = new Date().toLocaleString('pt-BR');
const { texto, tela } = montarRelatorio(arquivos, { temE2e, falhasE2e, data });
mkdirSync(SAIDA, { recursive: true });
writeFileSync(join(SAIDA, 'relatorio.md'), texto);
writeFileSync(join(SAIDA, 'relatorio.json'), JSON.stringify(arquivos, null, 1));
writeFileSync(join(SAIDA, 'lacunas.md'), montarLacunas(arquivos, { raiz: RAIZ, data }));
console.log(tela);

if (args.includes('--gravar-base')) {
  if (!temE2e) {
    console.log('Base NÃO gravada: falta a medição de ponta a ponta (rode com --e2e).');
    process.exitCode = 1;
  } else {
    writeFileSync(join(RAIZ, 'ferramentas', 'cobertura', 'base.json'), JSON.stringify(montarBase(arquivos, data), null, 0).replace(/},"/g, '},\n"'));
    console.log('Base do portão gravada em ferramentas/cobertura/base.json');
  }
}
