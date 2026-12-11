// Ponta a ponta do visual em celular, tablet e computador (plano em materiais/plano-visual-telas-grandes.md):
// sem rolagem para o lado, largura do conteúdo, barra de baixo, letra que cresce com a tela e ajuste "Tamanho da letra".
// Uso: servidor na porta 8080 e  node tests/e2e-telas-grandes.mjs [--fotos]
// Com --fotos, grava fotos claro/escuro de cada tela em ferramentas/saida/fotos-telas-grandes/ (fora do git).
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-telas-grandes/', import.meta.url).pathname;
const TAMANHOS = [
  { nome: 'celular', largura: 390, altura: 844, conteudo: 560, letra: 16 },
  { nome: 'tablet', largura: 820, altura: 1180, conteudo: 720, letra: 17 },
  { nome: 'computador', largura: 1366, altura: 800, conteudo: 1040, letra: 18 }
];
const TELAS = ['#/home', '#/mapa', '#/perfil'];

const { ok, estado } = conferidor();
const browser = await chromium.launch();
if (FOTOS) mkdirSync(PASTA, { recursive: true });

const semRolagemLateral = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const tamanhoLetra = (page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

for (const t of TAMANHOS) {
  for (const tema of FOTOS ? ['light', 'dark'] : ['light']) {
    const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: t.largura, height: t.altura }, colorScheme: tema });
    const { page } = P;
    await P.abrir(); await P.cadastrar('Aluno Tela Grande');
    for (const tela of TELAS) {
      await P.abrir(tela);
      if (tema === 'light') {
        ok(await semRolagemLateral(page), `${t.nome} ${tela}: sem rolagem para o lado`);
        const largura = await page.evaluate(() => document.getElementById('conteudo').getBoundingClientRect().width);
        ok(largura <= t.conteudo + 1, `${t.nome} ${tela}: conteúdo com no máximo ${t.conteudo} px (tem ${Math.round(largura)})`);
      }
      if (FOTOS) await page.screenshot({ path: `${PASTA}${t.nome}-${tela.slice(2)}-${tema === 'light' ? 'claro' : 'escuro'}.png` });
    }
    if (tema === 'light') {
      ok(await tamanhoLetra(page) === t.letra, `${t.nome}: letra base de ${t.letra} px`);
      const barra = await page.locator('.barra-inferior').boundingBox();
      ok(barra && Math.abs(barra.y + barra.height - t.altura) < 2, `${t.nome}: barra de navegação embaixo`);
    }
    ok(P.erros.length === 0, `${t.nome} (${tema}): sem erros no console${P.erros.length ? `: ${P.erros[0]}` : ''}`);
    await P.ctx.close();
  }
}

// ---- Ajuste "Tamanho da letra" no Perfil (celular pequeno, o caso mais apertado)
const A = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 } });
await A.abrir(); await A.cadastrar('Aluno Letra');
await A.abrir('#/perfil');
await A.page.click('.opcoes-letra [data-letra="maior"]');
ok(await tamanhoLetra(A.page) === 20, 'Muito grande: letra base passa de 16 para 20 px na hora');
ok((await A.page.getAttribute('.opcoes-letra [data-letra="maior"]', 'aria-pressed')) === 'true', 'o botão escolhido fica marcado');
for (const tela of TELAS) {
  await A.abrir(tela);
  ok(await semRolagemLateral(A.page), `Muito grande no celular de 360 px, ${tela}: sem rolagem para o lado`);
}
ok(await tamanhoLetra(A.page) === 20, 'a escolha continua depois de abrir o app de novo');
if (FOTOS) {
  await A.page.evaluate(() => scrollTo(0, 0));
  await A.page.screenshot({ path: `${PASTA}celular-perfil-letra-muito-grande-topo.png` });
  await A.page.locator('.opcoes-letra').scrollIntoViewIfNeeded();
  await A.page.screenshot({ path: `${PASTA}celular-perfil-letra-muito-grande-ajuste.png` });
}
await A.page.click('.opcoes-letra [data-letra="normal"]');
ok(await tamanhoLetra(A.page) === 16, 'Normal: volta a 16 px');
ok(A.erros.length === 0, 'ajuste da letra: sem erros no console');

await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s).` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
