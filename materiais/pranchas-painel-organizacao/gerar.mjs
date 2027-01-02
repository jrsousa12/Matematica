// Gera a prévia da organização do painel (etapa 4 do plano de organização): abre o painel de verdade com a turma fictícia,
// guarda cada tela como está hoje e monta a proposta com as mesmas peças.
// Uso: node gerar.mjs <pasta-de-saída>   (precisa de ferramentas/saida/snapshots-2.0; sobe o próprio servidor na 8197)
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
import { montarProposta } from './proposta.js';

const RAIZ = new URL('../../', import.meta.url).pathname, AQUI = new URL('.', import.meta.url).pathname;
const PAINEL = join(RAIZ, 'painel-professor-9ano'), SAIDA = process.argv[2];
mkdirSync(SAIDA, { recursive: true });
const pasta = join(RAIZ, 'ferramentas/saida/snapshots-2.0');
const arquivos = readdirSync(pasta).filter((f) => f.endsWith('.json')).map((f) => join(pasta, f));
const ultima = arquivos.flatMap((f) => (JSON.parse(readFileSync(f, 'utf8')).respostas ?? []).map((r) => r.respondida_em.slice(0, 10))).sort().at(-1);
const servidor = spawn('python3', ['-m', 'http.server', '8197'], { cwd: PAINEL, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light', serviceWorkers: 'block', locale: 'pt-BR' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  await page.clock.setFixedTime(new Date(Date.parse(`${ultima}T12:00:00-03:00`) + 86400000));
  const ir = async (rota) => { await page.goto(`http://localhost:8197/#/${rota}`); await page.waitForSelector('main h1'); await page.waitForTimeout(500); };
  const guardar = () => page.evaluate(() => { // o que está escolhido vira atributo, para a cópia sair igual
    document.querySelectorAll('main input').forEach((i) => (/checkbox|radio/.test(i.type) ? i.toggleAttribute('checked', i.checked) : i.type !== 'file' && i.setAttribute('value', i.value)));
    document.querySelectorAll('main option').forEach((o) => o.toggleAttribute('selected', o.selected));
    return document.querySelector('main').innerHTML;
  });
  await ir('importar'); await page.setInputFiles('#arquivos', arquivos); await page.waitForSelector('#relatorio .tabela');
  // Exemplos: lista da chamada, liberação e um código de cada tipo
  await ir('turma'); await page.fill('#chamada', Array.from({ length: 24 }, (_, i) => `Aluno Teste ${String(i + 1).padStart(2, '0')}`).join('\n'));
  await page.click('#salvar-lista'); await page.waitForSelector('[data-termo]');
  await ir('liberacao'); await page.selectOption('#ate', { index: 6 }); await page.waitForTimeout(300);
  await ir('simulados'); await page.fill('#form-simulado [name=nome]', 'Simulado bimestral 1'); await page.click('#form-simulado [type=submit]'); await page.waitForSelector('[data-prova]');
  await page.fill('#form-desafio [name=nome]', 'Desafio do 1º bimestre'); await page.click('#form-desafio [type=submit]'); await page.waitForSelector('[data-desafio]');
  await ir('revisao'); await page.fill('#form-revisao [name=nome]', 'Revisão de quinta');
  for (const i of [0, 1, 2]) await page.locator('#form-revisao [name=hab-revisao]').nth(i).check();
  await page.click('#form-revisao [type=submit]'); await page.waitForSelector('[data-resultado]');

  const hoje = {};
  for (const rota of ['hoje', 'painel', 'turma', 'habilidades', 'contas', 'liberacao', 'simulados', 'revisao', 'questoes', 'abertas', 'importar', 'exportar', 'documentos', 'config']) {
    await ir(rota); hoje[rota] = await guardar();
  }
  await ir('painel');
  const fichas = {};
  for (const ra of await page.$$eval('[data-ra]', (b) => [...new Set(b.map((x) => x.dataset.ra))])) {
    await page.click(`[data-ra="${ra}"]`); fichas[ra] = await page.innerHTML('#modal-aluno'); await page.click('#modal-aluno [data-fechar]');
  }
  const nova = await page.evaluate(montarProposta, hoje);
  const casca = await page.evaluate(() => ['.topo', '.areas'].map((s) => document.querySelector(s).outerHTML).join(''));
  writeFileSync(join(SAIDA, 'telas.js'), `const TELAS = ${JSON.stringify({ hoje, nova, fichas, casca })};\n`);
  cpSync(join(PAINEL, 'css'), join(SAIDA, 'css'), { recursive: true });
  cpSync(join(PAINEL, 'fontes'), join(SAIDA, 'fontes'), { recursive: true });
  for (const f of ['index.html', 'tela.html', 'tela.js', 'novo.css']) cpSync(join(AQUI, f), join(SAIDA, f));
  console.log('telas', Object.keys(hoje).length, '->', Object.keys(nova).length, 'fichas', Object.keys(fichas).length);
} finally { await browser.close(); servidor.kill(); }
