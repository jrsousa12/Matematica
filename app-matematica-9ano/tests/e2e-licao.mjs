// Ponta a ponta da lição no formato V6.5 (ideia, exemplo com [[ ]], atenção, guiado com dica e resumo da ficha).
// Usa a lição de exemplo de 9N1.5 do rascunho, gravada direto no banco (ainda não publicada).
// Uso: servidor na porta 8080 e  node tests/e2e-licao.mjs [--fotos]  (fotos claro/escuro em ferramentas/saida/fotos-licao/)
import { readFileSync, mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-licao/', import.meta.url).pathname;
const [licao] = JSON.parse(readFileSync(new URL('../../conteudo-2027/rascunho/licao-9N1.5.json', import.meta.url)));
const browser = await chromium.launch();

async function percorrer(esquema) {
  const A = await novaPessoa(browser, '2027-02-15', { colorScheme: esquema });
  const { page } = A;
  await A.abrir(); await A.cadastrar('Aluno Lição');
  await A.gravar('licoes_hab', [licao]);
  await A.abrir(`#/licao/${licao.id}`);
  const tipos = [];
  for (let i = 0; i < 12; i++) {
    const cls = await page.locator('.tela-licao').getAttribute('class');
    const tipo = cls.match(/tela-licao--(\w+)/)[1];
    tipos.push(tipo);
    if (FOTOS && !tipos.slice(0, -1).includes(tipo)) {
      if (tipo === 'exemplo') await page.waitForTimeout(6500);
      await page.screenshot({ path: `${PASTA}${esquema}-${i + 1}-${tipo}.png`, fullPage: true });
    }
    if (esquema === 'light' && tipo === 'guiado') {
      await page.click('#ver-dica');
      ok(await page.locator('#dica:visible').count() === 1, 'guiado: a dica aparece no toque');
      for (const t of ['-', '5']) await page.click(`[data-tecla="${t}"]`);
      await page.click('#conferir');
      ok(await page.locator('#resposta-guiada .feedback--acerto').count() === 1, 'guiado: corrige na hora, em gaveta');
      ok((await A.ler('respostas')).length === 0, 'guiado: não grava resposta nem XP');
      ok(!(await page.locator('#avancar').getAttribute('class')).includes('secundario'), 'guiado: Continuar só fica amarelo depois de responder');
    }
    if (!(await page.locator('#avancar').count())) break;
    await page.click('#avancar');
  }
  return { A, tipos };
}

if (FOTOS) mkdirSync(PASTA, { recursive: true });
const { A, tipos } = await percorrer('light');
const { page } = A;
ok(tipos[0] === 'ideia' && tipos.includes('atencao') && tipos.includes('guiado') && tipos.at(-1) === 'fim',
  `as telas seguem a lição (${tipos.join(', ')})`);
ok(tipos.filter((t) => t === 'guiado').length === 1, 'o guiado da lição substitui a questão do banco');
ok(await page.locator('.resumo-licao li').count() === licao.ficha.topicos.length, 'resumo mostra os tópicos da ficha');
ok(await page.locator('a[href="#/ficha/9N1.5"]').count() === 1, 'resumo leva à ficha completa');
ok(await page.locator('a.botao[href="#/habilidade/9N1.5"]', { hasText: 'Concluir' }).count() === 1, 'última tela tem "Concluir"');

// Volta à primeira tela: figura grande, número destacado na cor do bimestre, faixa do bimestre na folha
await page.click('a.questao-topo__sair'); await page.waitForTimeout(300);
ok(/#\/habilidade\/9N1\.5/.test(page.url()), 'X sai da lição para a habilidade');
await A.abrir(`#/licao/${licao.id}`);
ok(await page.locator('.tela-licao--ideia figure.figura svg').count() === 1, 'ideia: figura da reta numérica aparece');
ok(await page.locator('.tela-licao--ideia mark.destaque').innerText() === '2', 'ideia: [[2]] vira número destacado');
const faixa = await page.locator('.folha-licao').evaluate((e) => getComputedStyle(e).borderTopWidth);
ok(faixa === '8px', 'folha tem a faixa do bimestre');
await page.click('#avancar'); await page.click('#avancar');
ok(await page.locator('#revelar:visible').count() === 1, 'exemplo: passos entram um a um, com botão para pular');
await page.click('#revelar');
ok(await page.locator('.passos--todos').count() === 1, 'exemplo: pular mostra todos os passos');

// Ficha-resumo: ficha de estudo da lição nova e "Salvar como imagem"
await A.abrir('#/ficha/9N1.5');
ok(await page.locator('.ficha-estudo').count() >= 2, 'ficha mostra uma ficha de estudo por lição (nova e provisórias)');
const nova = page.locator('.ficha-estudo', { hasText: licao.titulo });
ok(await nova.locator('.resumo-licao li').count() === licao.ficha.topicos.length, 'ficha nova: tópicos');
ok(await nova.locator('.ficha-exemplo').count() === 1 && await nova.locator('.atencao__caixa').count() === 1, 'ficha nova: exemplo e "cuidado com"');
if (FOTOS) await page.screenshot({ path: `${PASTA}light-ficha.png`, fullPage: true });
const [baixado] = await Promise.all([page.waitForEvent('download'), page.click('#salvar-imagem')]);
const caminho = await baixado.path();
const tamanho = (await import('node:fs')).statSync(caminho).size;
ok(baixado.suggestedFilename() === 'ficha-9N1.5.png' && tamanho > 20000, `"Salvar como imagem" baixa o PNG (${tamanho} bytes)`);
if (FOTOS) (await import('node:fs')).copyFileSync(caminho, `${PASTA}imagem-ficha-9N1.5.png`);

// Animações desligadas: passos de uma vez, sem botão
await page.evaluate(() => localStorage.setItem('mat9_animacoes', 'nao'));
await page.reload(); await page.waitForTimeout(800); await page.click('#avancar'); await page.click('#avancar');
ok(await page.locator('#revelar:visible').count() === 0, 'sem animações: os passos já aparecem todos');

const B = FOTOS ? (await percorrer('dark')).A : null;
const erros = [...A.erros, ...(B ? B.erros : [])];
ok(erros.length === 0, `sem erros no console (${erros.slice(0, 3).join(' | ')})`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s)` : '\nTodos os testes passaram');
process.exit(estado.falhas ? 1 : 0);
