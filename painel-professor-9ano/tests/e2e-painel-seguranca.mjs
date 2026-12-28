// Arquivo de aluno adulterado: põe código em CADA campo, um por arquivo, importa os aceitos, abre todas as abas e fichas
// e confere que nada executou. Repete com um banco já contaminado (arquivo importado antes da correção ou backup mexido),
// desligando a CSP, para provar que a tela escapa os valores mesmo sem a proteção do navegador.
// Sobe o próprio servidor na porta 8084. Rodar: cd painel-professor-9ano && node tests/e2e-painel-seguranca.mjs
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
import { validarSnapshot } from '../js/import/validator.js';

const aqui = join(fileURLToPath(import.meta.url), '..', '..');
const base = JSON.parse(readFileSync(join(aqui, 'tests', 'exemplo-2.0.json'), 'utf8'));
// O texto livre do aluno (F10.4) também entra no ataque.
base.abertas = [{ atividade: '9N2.3_a01', texto: 'Não voltou.', enviada_em: '2027-04-19T19:00:00-03:00' }];
const ABERTA = [{ id: '9N2.3_a01', habilidade: '9N2.3', titulo: 'T', enunciado: 'E', esperada: 'R', criterios: ['C'] }];
const URL_PAINEL = 'http://localhost:8084/';
let falhas = 0;
const confere = (nome, ok, extra = '') => { console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`); if (!ok) falhas++; };

const caminhos = [];
const anda = (v, p) => {
  if (Array.isArray(v)) { if (v.length) anda(v[0], [...p, 0]); else caminhos.push(p); }
  else if (v && typeof v === 'object') Object.keys(v).forEach((k) => anda(v[k], [...p, k]));
  else caminhos.push(p);
};
anda(base, []);
for (const extra of [['export_log', 'total_exportacoes'], ['sessoes', 0, 'xp_ganho'], ['sessoes', 0, 'codigo'], ['preferencias', 'visual']]) caminhos.push(extra);
// Envenena o campo em TODOS os itens da lista (a ficha mostra os mais recentes, não o primeiro).
const poe = (o, [k, ...resto], v) => {
  if (typeof k === 'number' && Array.isArray(o)) { if (!o.length) o.push({}); o.forEach((x, i) => (resto.length ? poe(x, resto, v) : (o[i] = v))); return; }
  if (!resto.length) { o[k] = v; return; }
  o[k] ??= typeof resto[0] === 'number' ? [] : {};
  poe(o[k], resto, v);
};
// Dois ataques no mesmo texto: fechar a marca e criar outra, e usar aspas para sair de um atributo e pendurar um evento.
const roda = (campo) => `window.__xss=(window.__xss||[]).concat('${campo}')`;
const carga = (campo) => `" autofocus onfocus="${roda(campo)}" onmouseover="${roda(campo)}" data-x=""><img src=x onerror="${roda(campo)}">`;
const arquivos = [];
caminhos.forEach((p, n) => {
  const s = structuredClone(base);
  s.perfil.ra = String(800000 + n); s.perfil.nome = `Aluno ${n}`;
  poe(s, p, carga(p.join('.')));
  const texto = JSON.stringify(s);
  if (validarSnapshot(texto, { turma_codigo: base.turma_codigo }).ok) arquivos.push({ name: `m${n}.json`, mimeType: 'application/json', buffer: Buffer.from(texto) });
});

const servidor = spawn('python3', ['-m', 'http.server', '8084'], { cwd: aqui, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();

async function percorrer(page) {
  for (const aba of ['habilidades', 'questoes', 'abertas', 'simulados', 'exportar', 'config', 'importar', 'painel']) {
    await page.goto(`${URL_PAINEL}#/${aba}`);
    await page.waitForFunction((a) => location.hash === '#/' + a && !document.querySelector('#conteudo .carregando'), aba);
  }
  await page.waitForSelector('#tabela tbody tr');
  const ras = await page.$$eval('#tabela .link-aluno', (l) => l.length);
  const quebradas = [];
  for (let i = 0; i < ras; i++) {
    for (const bloco of await page.locator('#tabela tbody tr').nth(i).locator('.mapa__bloco').all()) await bloco.hover().catch(() => {});
    await page.locator('#tabela .link-aluno').nth(i).click();
    const abriu = await page.waitForSelector('#modal-aluno[open]', { timeout: 3000 }).then(() => true, () => false);
    if (!abriu) quebradas.push(await page.locator('#tabela .link-aluno').nth(i).textContent());
    await page.keyboard.press('Escape');
  }
  await page.waitForTimeout(500);
  return { fichas: ras, quebradas: quebradas.map((n) => caminhos[Number(n.replace(/\D+/g, ''))]?.join('.') ?? n), executou: await page.evaluate(() => [...new Set(window.__xss || [])].join(' ')) };
}

try {
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  await ctx.route('**/js/data/2027/abertas.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(ABERTA) }));
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(`${URL_PAINEL}#/importar`);
  await page.waitForSelector('#dropzone');
  await page.setInputFiles('#arquivos', arquivos);
  await page.waitForSelector('#relatorio .tabela');
  let r = await percorrer(page);
  confere(`${arquivos.length} arquivos adulterados aceitos: nada executa em ${r.fichas} fichas`, r.fichas === arquivos.length && r.executou === '', r.executou);
  confere('nenhuma ficha deixa de abrir', r.quebradas.length === 0, `${r.quebradas.join(', ')} | ${[...new Set(erros)].join(' | ').slice(0, 400)}`);

  await page.route('**/*', async (rota) => {
    if (rota.request().resourceType() !== 'document') return rota.continue();
    const resposta = await rota.fetch();
    return rota.fulfill({ response: resposta, body: (await resposta.text()).replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '') });
  });
  await page.goto(`${URL_PAINEL}?semcsp=1#/painel`);
  r = await percorrer(page);
  confere('os mesmos arquivos, sem CSP: nada executa', r.executou === '', r.executou);

  // Banco contaminado (importado antes da correção ou backup mexido), ainda sem CSP.
  await page.evaluate((mau) => new Promise((res) => {
    const q = indexedDB.open('painel_matematica_9ano');
    q.onsuccess = () => {
      const t = q.result.transaction(['alunos', 'sessoes'], 'readwrite');
      for (const loja of ['alunos', 'sessoes']) t.objectStore(loja).openCursor().onsuccess = (e) => {
        const c = e.target.result; if (!c) return;
        const v = c.value;
        if (loja === 'sessoes') v.xp_ganho = mau;
        else { v.export_log = { ...v.export_log, total_exportacoes: mau }; v.progresso = { ...v.progresso, nivel: mau, streak_atual: mau, streak_recorde: mau }; }
        c.update(v); c.continue();
      };
      t.oncomplete = res;
    };
  }), carga('banco'));
  await page.goto(`${URL_PAINEL}?semcsp=2#/painel`);
  r = await percorrer(page);
  confere('banco contaminado, sem CSP: nada executa nas fichas', r.executou === '', r.executou);
} finally {
  await browser.close();
  servidor.kill();
}
console.log(falhas ? `\n${falhas} verificação(ões) falharam.` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
