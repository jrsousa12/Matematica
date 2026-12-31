// Veredito antes de passar do teste ao main (CLAUDE.md, "Testes automatizados").
// Uso (na raiz do repositório):  node ferramentas/cobertura/antes-do-main.mjs
// Roda, nesta ordem, medindo a cobertura: verificar.mjs, testes unitários (app, painel, ferramentas),
// testes de ponta a ponta e a regra dos 100% (toda linha de código executada por algum teste).
// Para na primeira falha. Um teste de ponta a ponta que falha é repetido 2 vezes: se alguma repetição passar,
// é instável (defeito a corrigir, não a ignorar). Sem 100%, lista as linhas que faltam
// (ferramentas/saida/cobertura/lacunas.md) e o próximo passo é criar o teste que as executa.
// No fim imprime uma linha: PODE ou NÃO PODE ir para o main.
import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { listar, RAIZ, SAIDA, rodarUnitarios, rodarPontaAPonta, lerMedicoes, medirArquivos } from './medicao.mjs';
import { montarRelatorio } from './relatorio.mjs';
import { faltasParaCem } from './portao.mjs';
import { montarLacunas } from './lacunas.mjs';

const APP = 'app-matematica-9ano';
const PAINEL = 'painel-professor-9ano';
const REPETICOES = 2;

// Regra pura: recebe o que aconteceu em cada etapa e devolve o veredito.
// resultado: { etapa: 'verificar' | 'unitarios' | 'regras do banco' | 'e2e' | 'cobertura', falhas: [nomes], instavel: bool, semTeste?: n }
export function veredito(resultado) {
  if (resultado.falhas.length) {
    const quem = resultado.falhas.join(', ');
    if (resultado.etapa === 'e2e' && resultado.instavel) {
      return { pode: false, linha: `NÃO PODE ir para o main: ${quem} falhou e passou numa repetição (teste instável). Corrigir antes.` };
    }
    if (resultado.etapa === 'cobertura') {
      const n = resultado.falhas.length;
      return { pode: false, linha: `NÃO PODE ir para o main: ${resultado.semTeste} linha(s) de código em ${n} arquivo(s) sem teste (falta chegar a 100%). Lista: ferramentas/saida/cobertura/lacunas.md` };
    }
    return { pode: false, linha: `NÃO PODE ir para o main: falhou ${quem} (${resultado.etapa}).` };
  }
  return { pode: true, linha: 'PODE ir para o main: verificar, testes unitários e de ponta a ponta passaram, e 100% do código é executado pelos testes.' };
}

// Quais arquivos de ponta a ponta existem (app e painel), na ordem de execução.
export function listarE2e(raiz = RAIZ) {
  return [APP, PAINEL].flatMap((p) => listar(join(raiz, p, 'tests'), (n) => /^e2e-.*\.mjs$/.test(n))).sort();
}

// O portão de cobertura do verificar olha a medição guardada, que pode estar pela metade (rodada interrompida). Aqui ele não conta:
// esta rodada mede tudo de novo e, no fim, exige 100%, o que inclui qualquer arquivo sem teste.
function rodarVerificar() {
  const r = spawnSync('node', [join(RAIZ, 'ferramentas', 'verificar.mjs')], { cwd: RAIZ, encoding: 'utf8' });
  return r.stdout.split('\n').filter((l) => /^FALHA(?!\s+cobertura:)/.test(l)).map((l) => l.replace(/^FALHA\s+/, ''));
}

// Mede o que os testes executaram, grava o relatório e a lista de lacunas, e confere os 100%.
export function conferirCobertura() {
  const arquivos = medirArquivos(lerMedicoes());
  const data = new Date().toLocaleString('pt-BR');
  const { texto } = montarRelatorio(arquivos, { temE2e: true, data });
  const contas = faltasParaCem(arquivos);
  mkdirSync(SAIDA, { recursive: true });
  writeFileSync(join(SAIDA, 'relatorio.md'), texto);
  writeFileSync(join(SAIDA, 'relatorio.json'), JSON.stringify(arquivos, null, 1));
  writeFileSync(join(SAIDA, 'lacunas.md'), montarLacunas(arquivos, { raiz: RAIZ, data }));
  console.log(`cobertura: ${contas.cobertas} de ${contas.linhas} linhas executadas; ${contas.semTeste} sem teste em ${contas.faltando.length} arquivo(s)`);
  for (const f of contas.faltando.slice(0, 15)) console.log(`  ${String(f.linhas).padStart(4)}  ${f.arquivo}`);
  if (contas.faltando.length > 15) console.log(`  ... e mais ${contas.faltando.length - 15} arquivo(s) (ver lacunas.md)`);
  return { falhas: contas.faltando.map((f) => f.arquivo), semTeste: contas.semTeste };
}

// Regras de acesso do banco na nuvem, atacadas no emulador do Firebase (firebase/LEIA.md).
function rodarRegras() {
  const r = spawnSync('node', ['--test', join(RAIZ, 'firebase', 'testes', 'regras.test.mjs')], { cwd: RAIZ, encoding: 'utf8', timeout: 300000 });
  console.log(`regras do banco: ${r.status === 0 ? 'passaram' : 'FALHARAM (node --test firebase/testes/regras.test.mjs)'}`);
  return r.status === 0 ? [] : ['firebase/firestore.rules'];
}

export async function principal() {
  const verif = rodarVerificar();
  if (verif.length) return fechar({ etapa: 'verificar', falhas: verif, instavel: false });
  const uni = rodarUnitarios();
  if (uni.length) return fechar({ etapa: 'unitarios', falhas: uni, instavel: false });
  const regras = rodarRegras();
  if (regras.length) return fechar({ etapa: 'regras do banco', falhas: regras, instavel: false });
  const e2e = await rodarPontaAPonta([], { repeticoes: REPETICOES, pararNaFalha: true });
  if (e2e.falhas.length) return fechar({ etapa: 'e2e', ...e2e });
  return fechar({ etapa: 'cobertura', instavel: false, ...conferirCobertura() });
}

function fechar(resultado) {
  const v = veredito(resultado);
  console.log(v.linha);
  return v.pode ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await principal();
}
