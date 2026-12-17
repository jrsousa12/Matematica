// Veredito antes de passar do teste ao main (CLAUDE.md, "Testes automatizados").
// Uso (na raiz do repositório):  node ferramentas/cobertura/antes-do-main.mjs
// Roda, nesta ordem: verificar.mjs, testes unitários (app, painel, ferramentas) e testes de ponta a ponta.
// Para na primeira falha. Um teste de ponta a ponta que falha é repetido 2 vezes: se alguma repetição passar,
// é instável (defeito a corrigir, não a ignorar). No fim imprime uma linha: PODE ou NÃO PODE ir para o main.
import { spawnSync, spawn } from 'node:child_process';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { listar, RAIZ } from './medicao.mjs';

const APP = 'app-matematica-9ano';
const PAINEL = 'painel-professor-9ano';
const REPETICOES = 2;

// Regra pura: recebe o que aconteceu em cada etapa e devolve o veredito.
// resultado: { etapa: 'verificar' | 'unitarios' | 'e2e', falhas: [nomes], instavel: bool, detalhe?: string }
export function veredito(resultado) {
  if (resultado.falhas.length) {
    const quem = resultado.falhas.join(', ');
    if (resultado.etapa === 'e2e' && resultado.instavel) {
      return { pode: false, linha: `NÃO PODE ir para o main: ${quem} falhou e passou numa repetição (teste instável). Corrigir antes.` };
    }
    return { pode: false, linha: `NÃO PODE ir para o main: falhou ${quem} (${resultado.etapa}).` };
  }
  return { pode: true, linha: 'PODE ir para o main: verificar, testes unitários e de ponta a ponta passaram.' };
}

// Quais arquivos de ponta a ponta existem (app e painel), na ordem de execução.
export function listarE2e(raiz = RAIZ) {
  return [APP, PAINEL].flatMap((p) => listar(join(raiz, p, 'tests'), (n) => /^e2e-.*\.mjs$/.test(n))).sort();
}

const correr = (arquivo, cwd, timeout = 400000) => spawnSync('node', [arquivo], { cwd, encoding: 'utf8', timeout });

function rodarVerificar() {
  const r = spawnSync('node', [join(RAIZ, 'ferramentas', 'verificar.mjs')], { cwd: RAIZ, encoding: 'utf8' });
  const falhas = r.stdout.split('\n').filter((l) => l.startsWith('FALHA')).map((l) => l.replace(/^FALHA\s+/, ''));
  return falhas;
}

function rodarUnitarios() {
  const falhas = [];
  for (const pasta of [APP, PAINEL, 'ferramentas']) {
    const r = spawnSync('node', ['--test'], { cwd: join(RAIZ, pasta), encoding: 'utf8', timeout: 400000 });
    if (r.status !== 0) falhas.push(pasta);
  }
  return falhas;
}

async function rodarE2e() {
  const servidor = spawn('python3', ['-m', 'http.server', '8080'], { cwd: join(RAIZ, APP), stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1500));
  try {
    for (const arquivo of listarE2e()) {
      const nome = relative(RAIZ, arquivo);
      const ok = correr(arquivo, join(arquivo, '..', '..')).status === 0;
      console.log(`${ok ? 'passou' : 'FALHOU'}  ${nome}`);
      if (ok) continue;
      let passou = false;
      for (let i = 0; i < REPETICOES && !passou; i++) {
        passou = correr(arquivo, join(arquivo, '..', '..')).status === 0;
        console.log(`  repetição ${i + 1}: ${passou ? 'passou' : 'falhou'}`);
      }
      return { falhas: [nome], instavel: passou };
    }
    return { falhas: [], instavel: false };
  } finally {
    servidor.kill();
  }
}

export async function principal() {
  const verif = rodarVerificar();
  if (verif.length) return fechar({ etapa: 'verificar', falhas: verif, instavel: false });
  const uni = rodarUnitarios();
  if (uni.length) return fechar({ etapa: 'unitarios', falhas: uni, instavel: false });
  const e2e = await rodarE2e();
  return fechar({ etapa: 'e2e', ...e2e });
}

function fechar(resultado) {
  const v = veredito(resultado);
  console.log(v.linha);
  return v.pode ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await principal();
}
