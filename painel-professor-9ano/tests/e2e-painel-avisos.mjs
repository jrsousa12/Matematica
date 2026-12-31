// Ponta a ponta dos avisos de erro no painel: importar arquivos com avisos, o cartão na aba Turma, "Ver questão",
// "Resolvido" e "Reabrir". Sobe o próprio servidor na porta 8087. Rodar: cd painel-professor-9ano && node tests/e2e-painel-avisos.mjs
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
import { montarSnapshot2 } from '../../app-matematica-9ano/js/export/montador-2.js';

const aqui = join(fileURLToPath(import.meta.url), '..', '..');
const ler = (f) => JSON.parse(readFileSync(join(aqui, 'js', 'data', '2027', f), 'utf8'));
const comum = ler('bimestre-1.json').questoes.find((q) => q.tipo === 'multipla_escolha' && q.enunciado.includes('class="frac"')).id; // com fração no enunciado
const olimpiada = ler('olimpiadas.json')[0].id;

const pasta = mkdtempSync(join(tmpdir(), 'avisos-'));
const a = (questao_id, motivo) => ({ questao_id, motivo, em: '2027-02-15T10:00:00-03:00' });
const arquivo = (nome, ra, avisos) => {
  const caminho = join(pasta, `${ra}.json`);
  writeFileSync(caminho, JSON.stringify(montarSnapshot2({ quando: '2027-02-16T10:00:00-03:00', perfil: { nome, ra, turma_codigo: '9A-2027' },
    progresso: { xp_total: 0, nivel: 1, moedas: 0, streak_atual: 0, streak_recorde: 0, freezes_usados_semana: 0 }, avisos })));
  return caminho;
};
const arquivos = [arquivo('Ana <b>', '1', [a(comum, 'gabarito'), a(olimpiada, 'figura')]), arquivo('Bruno', '2', [a(comum, 'escrita'), a('9N1.1_q999', 'enunciado')])];

let falhas = 0;
const confere = (nome, ok) => { console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}`); if (!ok) falhas++; };
const servidor = spawn('python3', ['-m', 'http.server', '8087'], { cwd: aqui, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await page.clock.setFixedTime(new Date('2027-02-17T12:00:00-03:00'));
  await page.goto('http://localhost:8087/#/turma');
  await page.waitForSelector('h1');
  confere('sem aviso, o cartão não aparece', await page.locator('#avisos-erro').count() === 0);

  await page.goto('http://localhost:8087/#/importar');
  await page.waitForSelector('#dropzone');
  await page.setInputFiles('#arquivos', arquivos);
  await page.waitForSelector('#relatorio .tabela');
  await page.goto('http://localhost:8087/#/turma');
  const cartao = page.locator('#avisos-erro');
  await cartao.waitFor();
  confere('3 questões para ver', (await cartao.locator('h2').textContent()).includes('3 para ver'));
  const linha = (id) => cartao.locator('.aviso-linha', { has: page.locator(`[data-ver="${id}"]`) });
  const primeira = await cartao.locator('.aviso-linha').first().textContent();
  confere('a mais avisada em cima, com 2 alunos e os motivos', primeira.includes(comum) && primeira.includes('2 alunos') && primeira.includes('Tem erro de escrita (1)'));
  confere('o nome do aluno não vira código na tela', primeira.includes('Ana <b>') && await cartao.locator('b').count() === 0);

  const ver = linha(comum).locator('[data-ver]');
  await ver.click();
  await linha(comum).locator('.mensagem', { hasText: 'Certa:' }).waitFor();
  confere('"Ver questão" mostra o enunciado e a certa', await ver.getAttribute('aria-expanded') === 'true');
  confere('o enunciado não mostra código', !/<span|class=/.test(await linha(comum).locator('.mensagem').innerText()));
  await ver.click();
  confere('e esconde de novo', await linha(comum).locator('.mensagem').isHidden());
  await linha(olimpiada).locator('[data-ver]').click();
  await linha(olimpiada).locator('.mensagem', { hasText: 'Certa:' }).waitFor();
  confere('questão de olimpíada também abre', true);
  await linha('9N1.1_q999').locator('[data-ver]').click();
  await linha('9N1.1_q999').locator('.mensagem', { hasText: 'não está mais no banco' }).waitFor();
  await cartao.locator('.suave').last().click(); // toque fora dos botões não faz nada

  await linha(comum).locator('[data-resolver]').click();
  await page.locator('#avisos-erro h2', { hasText: '2 para ver' }).waitFor();
  confere('resolvida vai para o fim', (await cartao.locator('.aviso-linha').last().textContent()).includes(comum));
  await page.reload();
  await cartao.waitFor();
  confere('continua resolvida depois de reabrir o painel', (await linha(comum).locator('[data-resolver]').textContent()) === 'Reabrir');
  await linha(comum).locator('[data-resolver]').click();
  await page.locator('#avisos-erro h2', { hasText: '3 para ver' }).waitFor();
  confere('"Reabrir" volta para a lista', true);
  confere(`sem erros no console ${erros.join(' | ')}`, erros.length === 0);
} finally {
  await browser.close();
  servidor.kill();
}
console.log(falhas ? `${falhas} FALHA(S)` : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
