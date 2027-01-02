// Ponta a ponta dos caminhos raros do painel (regra dos 100%): banco da versão 1 que se atualiza, banco que não
// abre, telas sem alunos, PDF que não gera, importação que o banco recusa, backup (arquivo ruim e restauração),
// PIN, datas da liberação, link do relatório do aluno e link de tarefa sem área de transferência.
// Sobe o próprio servidor na porta 8086. Rodar: cd painel-professor-9ano && node tests/e2e-painel-cantos.mjs
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { comDobrasAbertas } from './auxiliar-dobras.mjs';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
import { gerarLinkRelatorio } from '../../app-matematica-9ano/js/motor/tarefas-link.js';

const aqui = join(fileURLToPath(import.meta.url), '..', '..');
const raiz = join(aqui, '..');
const pasta2 = join(raiz, 'ferramentas', 'saida', 'snapshots-2.0');
if (!existsSync(join(pasta2, 'problemas'))) {
  execFileSync('node', [join(raiz, 'ferramentas', 'gerar-snapshots.mjs'), '--hoje', '2026-03-20', '--semente', '9', '--schema', '2.0'], { stdio: 'ignore' });
}
const alunos = readdirSync(pasta2).filter((f) => f.endsWith('.json')).map((f) => join(pasta2, f));
const URL = 'http://localhost:8086/';

let falhas = 0;
const confere = (nome, ok, extra = '') => {
  console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`);
  if (!ok) falhas++;
};

const servidor = spawn('python3', ['-m', 'http.server', '8086'], { cwd: aqui, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, serviceWorkers: 'block' });
  await ctx.addInitScript(() => {
    window.__falha = JSON.parse(sessionStorage.getItem('__falha') || '{}');
    const abrir = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (...a) {
      if (window.__falha.abrir) throw new DOMException('bloqueado', 'SecurityError');
      return abrir.apply(this, a);
    };
    for (const m of ['put', 'getAll']) {
      const orig = IDBObjectStore.prototype[m];
      IDBObjectStore.prototype[m] = function (...a) {
        if (window.__falha[m] === this.name) throw new DOMException('cheio', 'QuotaExceededError');
        return orig.apply(this, a);
      };
    }
    const copiar = navigator.clipboard?.writeText?.bind(navigator.clipboard);
    if (copiar) navigator.clipboard.writeText = async (t) => { if (window.__falha.clip) throw new Error('sem'); return copiar(t); };
  });
  await comDobrasAbertas(ctx);
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('dialog', (d) => d.accept());
  // falha que vale também depois de recarregar (guardada na sessão da aba)
  const falha = (f) => page.evaluate((x) => { window.__falha = { ...window.__falha, ...x }; sessionStorage.setItem('__falha', JSON.stringify(window.__falha)); }, f);
  const ir = async (aba) => { await page.goto(`${URL}?t=${Date.now()}#/${aba}`); await page.waitForTimeout(700); }; // recarrega de verdade

  // banco da versão 1 (blocos): ao abrir, o painel atualiza e apaga os dados antigos dos alunos
  await page.goto(`${URL}manifest.webmanifest`).catch(() => page.goto(`${URL}icone.svg`));
  await page.addScriptTag({ url: `${URL}vendor/dexie.min.js` });
  await page.evaluate(async () => {
    const velho = new Dexie('painel_matematica_9ano');
    velho.version(1).stores({ config: 'key', alunos: 'ra, turma_codigo', progresso: 'ra', sessoes: '[ra+id], ra, data',
      respostas: '[ra+id], ra, bloco_id, respondida_em', dominio_bloco: '[ra+bloco_id], ra', badges: '[ra+id], ra',
      export_log_aluno: 'ra', import_log: '++id, lote_id, importado_em', import_snapshot: 'lote_id' });
    await velho.alunos.put({ ra: '1', turma_codigo: 'T', nome: 'Antigo' });
    velho.close();
  });
  await ir('exportar');
  confere('banco da versão 1 atualizado: alunos antigos apagados', (await page.textContent('#conteudo')).includes('Ainda não há alunos'));

  // banco que não abre
  await falha({ abrir: true });
  await ir('painel');
  confere('banco que não abre: aviso no lugar da tela', (await page.textContent('#conteudo')).includes('Não foi possível abrir o banco'));
  await falha({ abrir: false });

  // importação que o banco recusa, depois a de verdade
  await ir('importar');
  await falha({ put: 'alunos' });
  await page.setInputFiles('#arquivos', alunos.slice(0, 1));
  await page.waitForSelector('#relatorio .tabela');
  confere('importação recusada pelo banco aparece como erro', (await page.textContent('#relatorio')).includes('Falha ao gravar no banco'));
  await falha({ put: null });
  await ir('importar');
  await page.setInputFiles('#arquivos', alunos);
  await page.waitForSelector('#relatorio .tabela');

  // link do relatório do aluno: válido, inválido e aberto pelo endereço
  globalThis.location = { href: 'http://localhost:8080/' }; // o motor do app monta o link a partir do endereço
  const link = gerarLinkRelatorio({ nome: 'Bia', turma: '9A', xp: 120, questoes: 10, acertos: 7, streak: 3, dia: '2026-03-20' });
  await page.fill('#link-rel', 'https://exemplo/#r=@@@');
  await page.click('#ler-link-rel');
  confere('link de relatório inválido avisa', (await page.textContent('#res-link-rel')).length > 0);
  await page.fill('#link-rel', '');
  await page.click('#ler-link-rel');
  await page.fill('#link-rel', link);
  await page.click('#ler-link-rel');
  confere('link de relatório mostra nome, XP e acerto', /Bia.*120 XP.*70% certas/.test(await page.textContent('#res-link-rel')), await page.textContent('#res-link-rel'));
  await page.goto(`${URL}?t=${Date.now()}#/?r=${link.split('r=')[1]}`); // o professor abre o link que o aluno mandou
  await page.waitForSelector('#res-link-rel strong');
  confere('link do aluno aberto direto vai para Receber, em Arquivos, e mostra o relatório', page.url().includes('#/?r=') && (await page.textContent('#res-link-rel')).includes('Bia'));

  // tela que quebra ao montar (banco não deixa ler os alunos)
  await falha({ getAll: 'alunos' });
  await ir('exportar');
  confere('tela que quebra ao montar mostra o aviso', (await page.textContent('#conteudo')).includes('Não foi possível montar esta tela'));
  await ir('painel');
  confere('e também numa tela sem partes', (await page.textContent('#conteudo')).includes('Não foi possível montar esta tela'));
  await ir('arquivos?parte=imprimir'); await page.click('[data-parte=relatorios]');
  await page.waitForFunction(() => /Não foi possível montar esta tela/.test(document.querySelector('#parte').textContent));
  confere('tocar numa parte que quebra mostra o aviso no lugar da anterior', await page.locator('.lista-documentos').count() === 0);
  await falha({ getAll: null });

  // PDF que não gera (biblioteca não carrega)
  await page.route('**/vendor/jspdf*', (r) => r.abort());
  await ir('exportar');
  await page.click('#pdf');
  await page.waitForFunction(() => /Não foi possível gerar o PDF/.test(document.body.textContent));
  confere('PDF da turma que não gera avisa', true);
  await page.click('#pdf-hab');
  await page.waitForFunction(() => /Não foi possível gerar o PDF/.test(document.querySelector('#aviso-hab').textContent));
  confere('PDF por habilidade que não gera avisa', true);
  await page.unroute('**/vendor/jspdf*');

  // link de tarefa sem área de transferência: o link aparece na tela
  await ir('habilidades');
  await page.click('[data-habilidade]');
  await falha({ clip: true });
  await page.click('[data-mandar-tarefa]');
  await page.waitForFunction(() => document.querySelector('#link-tarefa-aviso').textContent.length > 0);
  confere('link de tarefa sem área de transferência aparece na tela', (await page.textContent('#link-tarefa-aviso')).includes('Link da tarefa: http'));

  // Liberação: mudar a data de uma habilidade e a data de uma prova
  await ir('liberacao');
  await page.selectOption('#ate', '3');
  await page.waitForSelector('#abertas [data-codigo]');
  await page.fill('#abertas [data-codigo]', '2026-02-20');
  await page.dispatchEvent('#abertas [data-codigo]', 'change');
  await page.waitForTimeout(300);
  await page.fill('[data-prova]', '2026-04-10');
  await page.dispatchEvent('[data-prova]', 'change');
  await page.waitForTimeout(300);
  await ir('liberacao');
  confere('data da habilidade mudada fica salva', (await page.inputValue('#abertas [data-codigo]')) === '2026-02-20');
  confere('data da prova fica salva', (await page.inputValue('[data-prova]')) === '2026-04-10');

  // backup: arquivo que não é backup, arquivo ruim e restauração de verdade
  await ir('config');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#baixar-backup')]);
  const backup = readFileSync(await dl.path());
  await page.setInputFiles('#arquivo-backup', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from('não é json') });
  await page.waitForFunction(() => document.querySelector('#aviso-backup').textContent.includes('Não foi possível ler'));
  confere('backup ilegível avisa', true);
  await page.setInputFiles('#arquivo-backup', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await page.waitForTimeout(300);
  confere('arquivo que não é backup mostra o erro', (await page.textContent('#aviso-backup')).length > 0);
  const copiaBoa = { name: 'b.json', mimeType: 'application/json', buffer: backup };
  await page.setInputFiles('#arquivo-backup', copiaBoa);
  await page.evaluate(async () => { const { db } = await import('./js/db/schema.js'); const put = db.alunos.bulkPut; db.alunos.bulkPut = () => { db.alunos.bulkPut = put; return Promise.reject(new Error('ERR_disco_cheio')); }; });
  await page.click('[data-faz=restaurar]');
  await page.waitForFunction(() => /ficou como estava/.test(document.querySelector('#janela-aviso').textContent));
  confere('cópia que o banco recusa: avisa e o painel fica como estava', true);
  await Promise.all([page.waitForEvent('load'), page.click('[data-faz=restaurar]')]);
  await page.waitForTimeout(700);
  confere('backup restaurado: o painel recarrega', page.url().includes('#/config'));

  // PIN: inválido, salvo, pedido ao abrir e removido
  await page.fill('#novo-pin', '12');
  await page.click('#salvar-pin');
  confere('PIN curto recusado', (await page.textContent('#aviso-pin')).includes('4 a 8 números'));
  await page.fill('#novo-pin', '2468');
  await page.click('#salvar-pin');
  await page.waitForFunction(() => document.querySelector('#aviso-pin').textContent.includes('PIN salvo'));
  confere('PIN salvo', true);
  await ir('config');
  await page.fill('#pin-entrada', '2468');
  await page.click('#pin-entrar');
  await page.waitForSelector('#remover-pin');
  await page.click('#remover-pin');
  confere('PIN removido', (await page.textContent('#aviso-pin')).includes('PIN removido'));

  const inesperados = erros.filter((e) => !/cheio|bloqueado|Failed|ERR_/.test(e));
  confere('sem erros inesperados na página', inesperados.length === 0, inesperados.join(' | '));
} finally {
  await browser.close();
  servidor.kill();
}
console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTudo certo.');
process.exitCode = falhas ? 1 : 0;
