// Caixa de areia dos testes dos comandos: uma CÓPIA do repositório numa pasta temporária (mat9-caixa-*),
// onde os comandos de ferramentas/ rodam e gravam à vontade sem tocar no repositório de verdade.
// A medição de cobertura conta o que roda na caixa para o arquivo de verdade (medicao.mjs, deCaixa).
import { cpSync, mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FORA = /\/(\.git|saida|node_modules)(\/|$)/;

export function novaCaixa() {
  const pasta = mkdtempSync(join(tmpdir(), 'mat9-caixa-'));
  cpSync(RAIZ, pasta, { recursive: true, filter: (o) => !FORA.test(o.slice(RAIZ.length)) });
  return {
    pasta,
    // Roda "node <args>" na raiz da caixa; saida = stdout + stderr juntos.
    rodar(args, { env = {}, timeout = 300000 } = {}) {
      // NODE_TEST_CONTEXT: posto pelo node --test que roda este teste; um node --test lá dentro mudaria de formato.
      const { NODE_TEST_CONTEXT, ...herdado } = process.env;
      const r = spawnSync(process.execPath, args, { cwd: pasta, encoding: 'utf8', timeout, env: { ...herdado, ...env } });
      return { status: r.status, saida: `${r.stdout || ''}${r.stderr || ''}` };
    },
    ler: (rel) => readFileSync(join(pasta, rel), 'utf8'),
    lerJson: (rel) => JSON.parse(readFileSync(join(pasta, rel), 'utf8')),
    lerBytes: (rel) => readFileSync(join(pasta, rel)),
    listar: (rel) => readdirSync(join(pasta, rel)),
    existe: (rel) => existsSync(join(pasta, rel)),
    escrever(rel, texto) {
      mkdirSync(dirname(join(pasta, rel)), { recursive: true });
      writeFileSync(join(pasta, rel), typeof texto === 'string' ? texto : JSON.stringify(texto, null, 1));
    },
    // Grava bytes crus (zip, imagem) na caixa.
    escreverBytes(rel, buf) {
      mkdirSync(dirname(join(pasta, rel)), { recursive: true });
      writeFileSync(join(pasta, rel), buf);
    },
    // Troca um trecho de um arquivo da caixa (o trecho precisa existir).
    trocar(rel, de, para) {
      const t = readFileSync(join(pasta, rel), 'utf8');
      if (!t.includes(de)) throw new Error(`trecho não encontrado em ${rel}: ${de}`);
      writeFileSync(join(pasta, rel), t.replace(de, para));
    },
    apagar: (rel) => rmSync(join(pasta, rel), { recursive: true, force: true }),
    fechar: () => rmSync(pasta, { recursive: true, force: true }),
  };
}
