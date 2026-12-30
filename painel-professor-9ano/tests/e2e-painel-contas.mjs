// Ponta a ponta da aba Contas (A4): vazia, turma de alunos fictícios treinando com as regras do app, ficha do aluno,
// turma sem erro e sem travado, celular. Sobe o próprio servidor na porta 8129.
// Uso: cd painel-professor-9ano && node tests/e2e-painel-contas.mjs [--fotos]   (fotos em ferramentas/saida/fotos-painel-contas/)
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';

const pasta = (p) => fileURLToPath(new URL(p, import.meta.url)), DADOS = 'ferramentas/saida/snapshots-contas';
const FOTOS = process.argv.includes('--fotos') ? pasta('../../ferramentas/saida/fotos-painel-contas/') : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
execFileSync('node', [pasta('../../ferramentas/gerar-snapshots.mjs'), '--hoje', '2026-03-20', '--schema', '2.0', '--saida', DADOS], { stdio: 'ignore' });
const arquivos = readdirSync(pasta(`../../${DADOS}`)).filter((f) => f.endsWith('.json')).map((f) => pasta(`../../${DADOS}/${f}`));
const modelo = JSON.parse(readFileSync(arquivos[0], 'utf8'));

let falhas = 0;
const ok = (certo, nome) => { console.log(`${certo ? 'OK    ' : 'FALHA '} ${nome}`); if (!certo) falhas += 1; };
const servidor = spawn('python3', ['-m', 'http.server', '8129'], { cwd: pasta('..'), stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const novaTela = async () => {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: FOTOS ? 2 : 1 })).newPage();
    page.erros = []; page.on('pageerror', (e) => page.erros.push(e.message)); page.on('console', (m) => m.type() === 'error' && page.erros.push(m.text()));
    await page.clock.setFixedTime(new Date('2026-03-21T12:00:00-03:00'));
    return page;
  };
  const ir = async (page, aba) => { await page.goto(`http://localhost:8129/#/${aba}`); await page.waitForSelector(aba === 'importar' ? '#dropzone' : 'main h1:text("Contas do dia")'); };
  const importar = async (page, lista) => { await ir(page, 'importar'); await page.setInputFiles('#arquivos', lista); await page.waitForSelector('#relatorio .tabela'); await ir(page, 'contas'); };
  const foto = (alvo, nome, op) => (FOTOS ? alvo.screenshot({ path: `${FOTOS}${nome}.png`, ...op }) : null);
  const texto = (page, s = 'main') => page.locator(s).innerText();

  // ---------- Vazia
  const page = await novaTela(); await ir(page, 'contas');
  ok(/Ninguém começou ainda/.test(await texto(page)) && await page.locator('#cartoes-contas').count() === 0, 'sem dados, a aba explica');
  ok(await page.locator('.abas a').nth(3).innerText() === 'Contas' && await page.locator('.abas a[aria-current]').innerText() === 'Contas', 'aba Contas depois de Habilidades');

  // ---------- Turma
  await importar(page, arquivos);
  const cartoes = await texto(page, '#cartoes-contas');
  ok(/Treinaram na semana\s*\d+ de 24\s*4 ainda não começaram/.test(cartoes) && /Erro mais comum\s*\d+ vezes/.test(cartoes), `cartões ${cartoes.replace(/\s+/g, ' ')}`);
  ok(await page.locator('.degraus li').count() === 10 && await page.locator('.aluno-chip').count() === 20, 'os 10 degraus com os 20 alunos que começaram');
  const travados = await page.locator('.aluno-chip--travado').count();
  ok(travados > 0 && new RegExp(`Travados\\s*${travados}\\s`).test(cartoes) && /\(travado\)/.test(await page.locator('.aluno-chip--travado').first().innerText()), `travados em amarelo e por escrito (${travados})`);
  ok(/Ainda não começaram: Aluno Teste/.test(await texto(page, '.degraus-faltam')), 'quem não começou aparece');
  ok(await page.locator('.tabela-erros tbody tr').count() === 8 && await page.locator('.tabela-erros s').count() === 8, '8 erros, cada um com exemplo');
  const linhas = await page.locator('#tabela-contas tbody tr').allInnerTexts();
  ok(linhas.length === 24 && linhas.slice(0, travados).every((l) => /Travado/.test(l)) && !linhas.slice(travados).some((l) => /Travado/.test(l)) && linhas.some((l) => /Não começou/.test(l)), 'tabela com todos, travados primeiro');
  await foto(page, '01-turma', { fullPage: true });

  // ---------- Ficha
  await page.locator('.aluno-chip--travado').first().click(); await page.waitForSelector('#modal-aluno[open]');
  ok(/Contas do dia[\s\S]*dias de treino neste degrau sem subir[\s\S]*Degrau de hoje[\s\S]*O que mais erra nas contas/.test(await texto(page, '#modal-aluno')), 'a ficha abre com o degrau, o aviso e os erros');
  ok(await page.locator('.caminho span').count() === 10 && await page.locator('.caminho .agora').count() === 1, 'as 10 bolinhas, com a de agora');
  await page.locator('.caminho').scrollIntoViewIfNeeded(); await foto(page, '02-ficha');
  await page.click('#modal-aluno [data-fechar]');
  await page.locator('#tabela-contas tr', { hasText: 'Não começou' }).first().locator('button').click();
  ok(/Ainda não fez as Contas do dia/.test(await texto(page, '#modal-aluno')), 'pela tabela, a ficha de quem não começou'); await page.click('#modal-aluno [data-fechar]');

  // ---------- Celular
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 800 }); await page.evaluate(() => scrollTo(0, 0));
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} px: nada vaza para o lado`);
    if (width === 390) await foto(page, '03-celular', { fullPage: true });
  }
  await page.locator('.aluno-chip--travado').first().click(); await page.waitForSelector('#modal-aluno[open]');
  ok(await page.evaluate(() => { const m = document.querySelector('#modal-aluno'); return m.scrollWidth <= m.clientWidth; }), 'a ficha cabe no celular');
  ok(page.erros.length === 0, `sem erros na página ${page.erros.slice(0, 3).join(' | ')}`);

  // ---------- Turma de um aluno só: completou, sem erro e sem ninguém travado
  const outra = await novaTela();
  await importar(outra, { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...modelo, contas: { comecou: true, degrau: 10, completo: true, ultimoDia: '2026-03-20', dias: { '2026-03-20': 10 }, erros: {} } })) });
  ok(/1 de 1\s*Todos já começaram[\s\S]*Sinais: × e ÷: 1 aluno\s[\s\S]*Nenhum nas últimas 4 semanas[\s\S]*Travados\s*0/.test(await texto(outra, '#cartoes-contas')), 'cartões sem erro nem travado');
  ok(/Nenhum erro conhecido/.test(await texto(outra)) && /Completo/.test(await texto(outra, '#tabela-contas')) && await outra.locator('.degraus-faltam').count() === 0, 'completo na tabela, sem lista de quem falta');
  ok(outra.erros.length === 0, 'sem erros na página');
} catch (e) { ok(false, `parou: ${e.message.split('\n')[0]}`); console.log(e.stack.split('\n').find((l) => l.includes('e2e-painel-contas'))); }
await browser.close(); servidor.kill();
console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
