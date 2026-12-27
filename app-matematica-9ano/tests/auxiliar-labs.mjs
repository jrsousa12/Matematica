// Ajudantes dos testes de ponta a ponta dos laboratórios reformados (e2e-labs-contas, e2e-labs-dados e e2e-labs-graficos).
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

export async function comecarLabs(nome) {
  const { ok, estado } = conferidor();
  const fotos = process.argv.includes('--fotos');
  const PASTA = new URL('../../ferramentas/saida/fotos-labs/', import.meta.url).pathname;
  if (fotos) mkdirSync(PASTA, { recursive: true });
  const browser = await chromium.launch();
  const P = await novaPessoa(browser, '2027-11-20', { deviceScaleFactor: fotos ? 2 : 1 });
  const { page } = P;
  page.setDefaultTimeout(8000);
  await P.abrir(); await P.cadastrar(nome);
  // O calendário de hoje só abre o 1º bimestre: libera as habilidades dos laboratórios para o caminho da lição aparecer
  await page.evaluate(async () => {
    const [{ salvarCalendario }, { LABS }] = await Promise.all([import('./js/db/hab-repo.js'), import('./js/ui/labs-jogos.js')]);
    await salvarCalendario({ versao: 'teste', habilidades: [...new Set(LABS.map((l) => l.habilidade))].filter(Boolean).map((codigo) => ({ codigo, desde: '2027-01-01' })) });
  });
  // No 6º laboratório usado abre a janela da conquista: fecha e segue
  await page.addLocatorHandler(page.locator('.modal [data-f]'), async () => { await page.click('.modal [data-f]'); });

  const texto = (sel) => page.locator(sel).innerText();
  const foto = async (arquivo) => {
    if (!fotos) return;
    for (const tema of ['light', 'dark']) { await page.emulateMedia({ colorScheme: tema }); await page.waitForTimeout(150); await page.screenshot({ path: `${PASTA}${arquivo}-${tema}.png`, fullPage: true }); }
    await page.emulateMedia({ colorScheme: 'light' });
  };
  const L = {
    ok, page, P, texto, foto,
    frase: () => texto('#lab-frase'),
    aba: (qual) => page.click(`[data-aba="${qual}"]`),
    escolher: (nomeEscolha, valor) => page.click(`[data-escolha="${nomeEscolha}"] [data-opcao="${valor}"]`),
    passo: async (chave, vezes = 1) => { for (let i = 0; i < Math.abs(vezes); i++) await page.click(`[data-passo="${chave}${vezes > 0 ? '+' : '-'}"]`); },
    valor: (chave) => texto(`[data-valor="${chave}"]`),
    moedas: () => page.evaluate(async () => (await (await import('./js/db/progress-repo.js')).obterProgresso()).moedas),
    // Pela lista e sem recarregar: recarregando, o calendário do arquivo voltaria
    async abrir(id) {
      await page.evaluate(() => { location.hash = '#/labs'; });
      await page.click(`.labs-grade [data-lab="${id}"]`); await page.waitForSelector('#lab-palco > *');
    },
    // Ponto do desenho nas medidas do viewBox, levado para a tela
    async ponto(sel, x, y) {
      const alvo = page.locator(sel); await alvo.scrollIntoViewIfNeeded();
      return alvo.evaluate((s, [px, py]) => { const r = s.getBoundingClientRect(); const v = s.viewBox.baseVal; return [r.left + (px / v.width) * r.width, r.top + (py / v.height) * r.height]; }, [x, y]);
    },
    // Arrasta passando por todos os pontos, sem soltar; aCada roda depois de cada um
    async arrastar(sel, pontos, aCada = () => {}) {
      const [primeiro, ...resto] = await Promise.all(pontos.map(([x, y]) => L.ponto(sel, x, y)));
      await page.mouse.move(...primeiro); await page.mouse.down(); await aCada();
      for (const p of resto) { await page.mouse.move(...p); await aCada(); }
      await page.mouse.up();
    },
    async conferir() { await page.click('[data-faz=conferir]'); await page.waitForSelector('#lab-rodape .lab-res'); return texto('#lab-rodape .lab-res'); },
    // Faz os 3 desafios: em cada um, erra primeiro (como começa) e depois acerta. Confere as 6 moedas.
    async desafios(id, passos) {
      const antes = await L.moedas();
      await L.aba('desafios');
      for (const [i, { errado, fazer, certo }] of passos.entries()) {
        const e = await L.conferir();
        ok(/Ainda não/.test(e) && errado.test(e), `${id}, desafio ${i + 1}: o erro explica (${e.replace(/\n/g, ' ')})`);
        await fazer();
        ok(await page.locator('#lab-rodape .lab-res').count() === 0, `${id}, desafio ${i + 1}: mexer tira o aviso`);
        await foto(`${id}-desafio-${i + 1}`);
        const c = await L.conferir();
        ok(/Certo! \+2 moedas/.test(c) && certo.test(c), `${id}, desafio ${i + 1}: certo (${c.replace(/\n/g, ' ')})`);
        await page.click('[data-faz=avancar]');
      }
      ok(/Laboratório completo/.test(await texto('.lab-res')) && await L.moedas() === antes + 6, `${id}: 3 desafios, 6 moedas`);
    },
    // Celular estreito, aba Explorar e Desafios: nada passa da borda. Botão pequeno demais para o dedo também acusa.
    async estreito(id) {
      await page.setViewportSize({ width: 320, height: 640 });
      for (const a of ['explorar', 'desafios']) {
        await L.aba(a);
        if (a === 'desafios' && await page.locator('[data-faz=refazer]').count()) await page.click('[data-faz=refazer]');
        ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id}: 320 px sem rolar para o lado (${a})`);
        const baixos = await page.$$eval('#lab-folha button', (l) => l.filter((b) => b.offsetParent && (b.offsetHeight < 40 || b.offsetWidth < 36)).map((b) => b.textContent.trim()));
        ok(baixos.length === 0, `${id}: botões do tamanho do dedo (${a}) ${baixos.join()}`);
        await foto(`${id}-320-${a}`);
      }
      await page.setViewportSize({ width: 390, height: 800 });
    },
    async fim() {
      ok(P.erros.length === 0, `sem erro no console ${P.erros.join(' | ')}`);
      await browser.close();
      console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
      process.exit(estado.falhas ? 1 : 0);
    }
  };
  return L;
}
