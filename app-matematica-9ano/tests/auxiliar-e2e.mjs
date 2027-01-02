// Ajudantes dos testes de ponta a ponta do app do aluno (Playwright + servidor estático na porta 8080).
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';

export const URL_APP = process.env.APP_URL || 'http://localhost:8080/';
export { chromium };

// App de teste (/teste/): sobe um servidor numa pasta temporária em que teste/app-matematica-9ano aponta para este
// código. Caderno e Arquipélago só existem lá (repaginação P1e). Devolve o endereço e como parar.
export async function servirTester(porta) {
  const { mkdtempSync, mkdirSync, symlinkSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { spawn } = await import('node:child_process');
  const pasta = mkdtempSync(join(tmpdir(), 'mat9-tester-'));
  mkdirSync(join(pasta, 'teste'));
  symlinkSync(new URL('..', import.meta.url).pathname, join(pasta, 'teste', 'app-matematica-9ano'));
  const servidor = spawn('python3', ['-m', 'http.server', String(porta)], { cwd: pasta, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  return { url: `http://localhost:${porta}/teste/app-matematica-9ano/`,
    parar: () => { servidor.kill(); rmSync(pasta, { recursive: true, force: true }); } };
}

// Ordenar: leva cada item ao lugar do alvo com as setas da tela e confere.
async function responderOrdenar(page, alvo) {
  for (let i = 0; i < alvo.length; i++) {
    const pos = await page.$$eval('.ordenar__item', (l) => l.map((x) => x.dataset.val));
    for (let k = pos.indexOf(alvo[i]); k > i; k--) await page.locator('.ordenar__item').nth(k).locator('[data-dir="-1"]').click();
  }
  await page.click('#confirmar-tipo');
}

export function conferidor() {
  const estado = { falhas: 0 };
  const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'FALHA'} ${msg}`); if (!cond) estado.falhas++; };
  return { ok, estado };
}

// Marca na tela a resposta de qualquer tipo de questão, sem esperar correção (serve também para prova sem feedback).
// certa = true acerta; false erra de propósito.
export async function marcarNaTela(page, q, certa = true) {
  if (q.tipo === 'numerica') {
    await page.fill('#digitado', certa ? q.resposta : '99999'); await page.click('#conferir');
  } else if (q.tipo === 'verdadeiro_falso') {
    await page.click(`.alternativa[data-valor="${(q.correta === certa) ? 'V' : 'F'}"]`);
  } else if (q.tipo === 'ordenar') {
    await responderOrdenar(page, certa ? q.correta.map(String) : [...q.correta].map(String).reverse());
  } else if (q.tipo === 'ligar_pares') {
    const pares = q.correta.map((p) => [String(p[0]), String(p[1])]);
    for (let i = 0; i < pares.length; i++) {
      const opcoes = await page.$$eval(`#par-${i} option`, (os) => os.map((o) => o.value).filter(Boolean));
      const errada = opcoes.find((o) => o !== pares[i][1]);
      await page.selectOption(`#par-${i}`, certa || i > 0 ? pares[i][1] : errada);
    }
    await page.click('#confirmar-tipo');
  } else if (q.tipo === 'calculo_guiado') {
    for (let i = 0; i < q.correta.length; i++) await page.fill(`#passo-${i}`, certa || i > 0 ? String(q.correta[i]) : '99999');
    await page.click('#confirmar-tipo');
  } else if (q.tipo === 'analise_erro') {
    const outra = q.linhas.map((_, i) => String(i + 1)).find((v) => v !== String(q.correta));
    await page.click(`.alternativa[data-valor="${certa ? q.correta : outra}"]`);
  } else {
    await page.click(`.alternativa[data-valor="${certa ? q.correta : 'ABCD'.replace(q.correta, '')[0]}"]`);
  }
}

// Uma "pessoa" com celular próprio: contexto do navegador, página, relógio simulado e leitura do banco.
// Modo leve (P1d): fica em "animações completas", para a máquina dos testes, mais lenta, não cortar o que
// os testes conferem (confete, passos da lição). Só o e2e-modo-leve.mjs passa { modoLeve: true }.
export async function novaPessoa(browser, diaInicial, { modoLeve = false, url = URL_APP, curiosidade = false, ...opcoes } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, acceptDownloads: true,
    permissions: ['clipboard-read', 'clipboard-write'], ...opcoes });
  if (!modoLeve) await ctx.addInitScript(() => { try { localStorage.setItem('mat9_modo_leve', 'completo'); localStorage.setItem('teste_mat9_modo_leve', 'completo'); } catch { /* sem armazenamento */ } });
  const page = await ctx.newPage();
  // A curiosidade do dia abre por cima da Início: nos outros testes ela é fechada quando atrapalha um toque.
  if (!curiosidade) await page.addLocatorHandler(page.locator('dialog.curiosa[open]'), (j) => {
    // Computador cheio: o toque pode não caber em 2 s. Por isso, sem limite de tempo, fecha direto na página se ainda estiver aberta.
    return j.locator('.curiosa__x').click({ timeout: 2000 }).catch(() => {})
      .then(() => page.evaluate(() => document.querySelector('dialog.curiosa[open] .curiosa__x')?.click()))
      .catch(() => {}); // a janela pode sair sozinha, junto com a tela
  });
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  const dia = (iso) => page.clock.setFixedTime(new Date(`${iso}T10:00:00-03:00`));
  await dia(diaInicial);
  // Espera a tela terminar de carregar (celular lento): o conteúdo existe e o "Carregando" já saiu.
  const pronta = () => page.waitForFunction(() => { const c = document.getElementById('conteudo');
    return c && c.childElementCount > 0 && !c.querySelector('.carregando, .estado--carregando')
      && !document.querySelector('#carga:not([hidden])'); }, null, { timeout: 15000 }).catch(() => {});
  // Prova sem correção: espera a questão i (a partir de 0) estar gravada como a da vez e desenhada.
  const questaoDaVez = async (i) => {
    for (let k = 0; k < 100; k++) {
      const s = (await ler('config', 'sessao_atual'))?.value;
      if (s?.corrente && s.itens.length === i) break;
      await page.waitForTimeout(100);
    }
    await page.waitForFunction((n) => document.querySelectorAll('.pontos .feito').length === n, i, { timeout: 10000 }).catch(() => {});
  };
  const abrir = async (hash = '') => {
    await page.goto(url + 'index.html?x=' + Date.now());
    if (hash) await page.evaluate((h) => { location.hash = h; }, hash);
    await page.waitForTimeout(1100);
    await pronta();
  };
  const banco = /\/teste\//.test(url) ? 'app_matematica_9ano_teste' : 'app_matematica_9ano'; // app de teste: banco próprio
  const ler = (loja, chave) => page.evaluate(async ([l, c, b]) => new Promise((res) => {
    const q = indexedDB.open(b);
    q.onsuccess = () => { const t = q.result.transaction(l).objectStore(l);
      const g = c === undefined ? t.getAll() : t.get(c); g.onsuccess = () => res(g.result); }; }), [loja, chave, banco]);
  const gravar = (loja, registros) => page.evaluate(async ([l, rs, b]) => new Promise((res) => {
    const q = indexedDB.open(b);
    q.onsuccess = () => { const t = q.result.transaction(l, 'readwrite');
      rs.forEach((r) => t.objectStore(l).put(r)); t.oncomplete = res; }; }), [loja, registros, banco]);
  // Cadastro em 2 passos (V6.9) e tour pulado.
  const cadastrar = async (nome) => {
    await page.waitForSelector('#continuar:visible, #nome:visible'); // a abertura pode demorar a aparecer
    if (await page.locator('#continuar:visible').count()) await page.click('#continuar');
    await page.fill('#nome', nome);
    await page.check('input[name=aceite]'); await page.click('button[type=submit]');
    await page.click('#comecar'); // passo 3 (aparência e céu): o que já vem marcado serve
    await page.waitForSelector('#pular-tour, .trilha-topo'); // espera a tela, não um tempo fixo (celular lento)
    if (await page.locator('#pular-tour').count()) await page.click('#pular-tour');
    await page.waitForSelector('.trilha-topo');
  };
  // Responde a questão que está na tela, qualquer que seja o tipo. Devolve a questão.
  const marcar = async (certa = true) => {
    const q = await ler('questoes_hab', (await ler('config', 'sessao_atual')).value.corrente.questao_id);
    await marcarNaTela(page, q, certa);
    return q;
  };
  const responder = async (certa = true) => {
    const q = await marcar(certa);
    await page.waitForSelector('#proxima');
    return q;
  };
  // "Tenho um código" (aba Praticar): abre a janela e usa o código. Devolve o erro que a janela mostrar ('' se aceitou).
  const usarCodigo = async (codigo, { abrirAba = true } = {}) => {
    if (abrirAba) { await abrir('#/praticar'); await page.click('#bloco-codigo'); }
    await page.fill('#campo-codigo', codigo);
    await page.click('#form-codigo [type=submit]');
    await page.waitForFunction(() => { const e = document.querySelector('#erro-codigo'); return !e || e.textContent; });
    return page.evaluate(() => document.querySelector('#erro-codigo')?.textContent ?? '');
  };
  // Responde a sessão inteira; acertar(i) diz se a questão i deve estar certa.
  // P5d: no fim da missão da trilha o baú abre por cima do Resultado; por padrão ele é fechado (Esc) para o teste
  // seguir no Resultado. O e2e-missoes.mjs passa { fecharBau: false } para conferir o baú.
  const responderSessao = async (acertar = () => true, { fecharBau = true } = {}) => {
    for (let i = 0; i < 30; i++) {
      await page.waitForTimeout(150);
      if (!(await page.locator('[data-formato]').count())) { // acabou, ou a próxima questão ainda não foi desenhada
        if (!(await ler('config', 'sessao_atual'))?.value?.corrente) break;
        await page.waitForSelector('[data-formato]', { timeout: 10000 });
      }
      // Fim da sessão: o app já guardou o fim, mas a tela da última questão ainda não trocou para o Resultado (leva ~0,5 s).
      if (!(await ler('config', 'sessao_atual'))?.value?.corrente) { await page.waitForSelector('[data-formato]', { state: 'detached', timeout: 10000 }); break; }
      await responder(acertar(i));
      await page.click('#proxima');
    }
    // Tudo respondido: espera o app fechar a sessão (XP, dias seguidos e Resultado) antes de conferir.
    for (let k = 0; k < 50 && (await ler('config', 'sessao_atual'))?.value?.corrente === null; k++) await page.waitForTimeout(100);
    await page.waitForTimeout(500);
    if (fecharBau && await page.locator('.tela-ceu').count()) await fecharBaus();
  };
  // Fecha os baús que estiverem na frente (P5d: o grande abre onde o aluno estiver quando a 3ª missão do dia fecha).
  async function fecharBaus() {
    await page.waitForTimeout(300);
    for (let i = 0; i < 5 && await page.locator('.bau-tela').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(250); }
  }
  return { usarCodigo, ctx, page, erros, dia, abrir, ler, gravar, cadastrar, marcar, responder, responderSessao, fecharBaus, pronta, questaoDaVez };
}

// Stories da Início (P3g): abre o story pelo id, avança até o último slide e toca no botão de ação dele.
export async function acionarStory(page, id) {
  await page.click(`[data-story="${id}"]`);
  const cta = page.locator('.sv__cta:visible');
  for (let i = 0; i < 4 && !(await cta.count()); i++) await page.keyboard.press('ArrowRight');
  await cta.click();
}
