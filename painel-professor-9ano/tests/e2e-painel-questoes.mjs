// Ponta a ponta das abas Documentos e Questões do painel (PDFs, modo projetor e imagem da questão). Não precisa de
// alunos importados. Sobe o próprio servidor na porta 8083. Rodar: cd painel-professor-9ano && node tests/e2e-painel-questoes.mjs
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
const aqui = join(fileURLToPath(import.meta.url), '..', '..');

let falhas = 0;
const confere = (nome, ok, extra = '') => {
  console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`);
  if (!ok) falhas++;
};

const servidor = spawn('python3', ['-m', 'http.server', '8083'], { cwd: aqui, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));

  // ---- Aba Documentos
  await page.goto('http://localhost:8083/#/documentos');
  await page.waitForSelector('.lista-documentos');
  confere('o endereço antigo abre Arquivos, na parte Imprimir (10 telas na fileira, fora Hoje)', (await page.$$('.abas a')).length === 10 && (await page.getAttribute('[data-parte=imprimir]', 'aria-pressed')) === 'true');
  const links = await page.$$eval('.lista-documentos a[target=_blank]', (as) => as.map((a) => a.getAttribute('href')));
  confere('Imprimir lista 4 PDFs (termo, prova A, prova B e gabarito)', links.length === 4 && links.every((l) => l.endsWith('.pdf')), links.join(','));
  for (const l of links) {
    const r = await page.request.get('http://localhost:8083/' + l);
    const corpo = r.ok() ? (await r.body()).subarray(0, 4).toString() : '';
    confere(`PDF ${l} abre e é um PDF de verdade`, corpo === '%PDF');
  }

  // ---- Aba Questões (F2.6, modo professor)
  await page.goto('http://localhost:8083/#/questoes');
  await page.waitForSelector('.questao-professor');
  confere('aba Questões mostra a resposta certa e a explicação', (await page.$$('.alternativas--grande li.certa, .resposta-grande')).length >= 1 && /Se acertar/.test(await page.textContent('.explicacao')));
  confere('Anterior começa desligado', await page.isDisabled('#q-anterior'));
  const textoAntes = await page.textContent('.questao-professor .suave');
  await page.click('#q-proxima');
  confere('Próxima muda a questão', (await page.textContent('.questao-professor .suave')) !== textoAntes && /Questão 2 de/.test(await page.textContent('.questao-professor .suave')));
  await page.selectOption('#sel-habilidade', { index: 1 });
  confere('trocar a habilidade volta à questão 1', /Questão 1 de/.test(await page.textContent('.questao-professor .suave')));
  // Todas as questões, de todos os tipos (escolha, V ou F, análise do erro, numérica, ordenar...), mostram a resposta certa.
  // A volta roda dentro da página: são milhares de questões, e um clique do Playwright em cada uma levaria minutos.
  const { vistas, semResposta, paradas } = await page.evaluate(() => {
    const sel = document.querySelector('#sel-habilidade'); const c = { vistas: 0, semResposta: 0, paradas: 0 };
    for (const h of [...sel.options].map((o) => o.value)) {
      document.querySelector('#sel-habilidade').value = h;
      document.querySelector('#sel-habilidade').dispatchEvent(new Event('change', { bubbles: true }));
      for (let n = 1; ; n++) {
        c.vistas++;
        if (!document.querySelector('.questao-professor li.certa, .questao-professor .resposta-grande')) c.semResposta++;
        if (!document.querySelector('.questao-professor .suave').textContent.includes(`Questão ${n} de`)) { c.paradas++; break; }
        const prox = document.querySelector('#q-proxima');
        if (prox.disabled) break;
        prox.click();
      }
    }
    return c;
  });
  confere('Próxima percorre cada habilidade até o fim', paradas === 0, `${paradas} parada(s)`);
  confere(`as ${vistas} questões de todas as habilidades mostram a resposta certa`, vistas > 100 && semResposta === 0, `${semResposta} sem resposta`);
  // Questão de olimpíada (5 alternativas): a primeira vira uma de A a E, só nesta página, sem mudar o arquivo.
  const ctx5 = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 900 } });
  const p5 = await ctx5.newPage();
  await p5.route('**/js/data/2027/bimestre-*.json', async (rota) => {
    const r = await rota.fetch(); const dados = await r.json();
    for (const q of dados.questoes) if (q.tipo === 'multipla_escolha') Object.assign(q, { prova: 'obmep', alternativas: [...q.alternativas, 'a quinta'], correta: 'E' });
    await rota.fulfill({ response: r, json: dados });
  });
  await p5.goto('http://localhost:8083/#/questoes');
  await p5.waitForSelector('.questao-professor');
  for (let i = 0; i < 40 && !(await p5.$('.alternativas--grande')); i++) await p5.click('#q-proxima');
  const l5 = await p5.$$eval('.alternativas--grande li', (l) => l.map((x) => x.textContent.trim()));
  confere('questão de 5 alternativas: letras de A a E, com a E certa', l5.length === 5 && l5.every((t, i) => t.startsWith(`${'ABCDE'[i]})`)) && /^E\) a quinta resposta certa/.test(l5[4]), l5.join(' | '));
  await p5.click('#q-projetor'); await p5.click('[data-p="rev"]');
  confere('projetor: a alternativa E aparece e fica marcada', /^E\) a quinta/.test((await p5.textContent('.projetor-alts li.certa')).trim()));
  await ctx5.close();
  // Modo projetor: abre na questão da tela, resposta escondida até pedir, Anterior/Próxima e Fechar.
  await page.selectOption('#sel-habilidade', { index: 0 });
  await page.click('#q-projetor');
  await page.waitForSelector('.projetor-tela');
  const topo = () => page.textContent('.projetor-topo span');
  confere('projetor abre na questão 1 sem a resposta', /Questão 1 de/.test(await topo()) && !(await page.$('.projetor-resp')));
  await page.click('[data-p="ant"]');
  confere('projetor: Anterior na primeira fica na primeira', /Questão 1 de/.test(await topo()));
  await page.click('[data-p="rev"]');
  confere('projetor: Mostrar resposta revela a resposta', /Resposta: /.test(await page.textContent('.projetor-resp')));
  await page.click('[data-p="prox"]');
  confere('projetor: Próxima avança e esconde a resposta de novo', /Questão 2 de/.test(await topo()) && !(await page.$('.projetor-resp')));
  await page.click('[data-p="ant"]');
  confere('projetor: Anterior volta', /Questão 1 de/.test(await topo()));
  await page.click('[data-p="fechar"]');
  confere('projetor: Fechar volta à aba', (await page.$$('.projetor-tela')).length === 0);

  // ---- Imagem da questão (Fase 6, 6.1e): uma cópia do conteúdo em que toda questão tem imagem, sem service worker (para o roteamento enxergar).
  const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 12"><rect width="20" height="12" fill="#fff"/><circle cx="10" cy="6" r="4" fill="#2552e0"/></svg>';
  const ctxImg = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const pg = await ctxImg.newPage();
  const errosImg = [];
  pg.on('pageerror', (e) => errosImg.push(e.message));
  await pg.route('**/imagens/2027/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }));
  await pg.route('**/js/data/2027/bimestre-*.json', async (r) => {
    const j = await (await r.fetch()).json();
    j.questoes.forEach((q) => { q.imagem = { arquivo: `${q.id}.svg`, descricao: `Desenho da questão ${q.id}.`, fonte: 'gemini' }; });
    await r.fulfill({ json: j });
  });
  await pg.goto('http://localhost:8083/#/questoes');
  await pg.waitForSelector('.questao-professor .questao-imagem img');
  const srcImg = await pg.getAttribute('.questao-professor .questao-imagem img', 'src');
  confere('aba Questões mostra a imagem da questão, pelo endereço publicado', /^imagens\/2027\/9[A-Z]\d\.\d+\/[\w.]+\.svg$/.test(srcImg), srcImg);
  confere('a descrição da imagem aparece embaixo', /^Imagem: Desenho da questão /.test(await pg.textContent('.questao-professor .questao-imagem figcaption')));
  confere('a imagem carregou', await pg.$eval('.questao-professor .questao-imagem img', (i) => i.complete && i.naturalWidth > 0));
  await pg.click('#q-projetor');
  await pg.waitForSelector('.projetor-tela .questao-imagem img');
  confere('modo projetor também mostra a imagem', (await pg.$$('.projetor-tela .questao-imagem img')).length === 1);
  await pg.click('[data-p="fechar"]');
  await pg.goto('http://localhost:8083/#/simulados');
  await pg.waitForSelector('#form-simulado');
  await pg.fill('#form-simulado [name=nome]', 'Prova com imagem');
  await pg.selectOption('#form-simulado [name=quantidade]', '10');
  await pg.click('#form-simulado button[type=submit]');
  await pg.waitForSelector('#lista-prova .questao-prova');
  const nProva = (await pg.$$('#lista-prova .questao-prova')).length;
  const nImg = (await pg.$$('#lista-prova .questao-prova .questao-imagem img')).length;
  confere('a prova impressa leva a imagem de cada questão', nProva > 0 && nImg === nProva, `${nImg} imagens em ${nProva} questões`);
  confere('sem erros nesta parte', errosImg.length === 0, errosImg.join(' | '));
  await ctxImg.close();

  confere('nenhum erro no console', erros.length === 0, erros.join(' | '));
} finally {
  await browser.close();
  servidor.kill();
}
console.log(falhas ? `\n${falhas} verificação(ões) falharam.` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
