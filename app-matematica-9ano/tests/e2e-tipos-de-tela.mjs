// Ponta a ponta do app em todos os tipos de tela (materiais/plano-tipos-de-tela.md): do celular de 280 px ao monitor largo,
// nada vaza para o lado; celular deitado com menu na lateral; questão em 2 colunas; monitor grande com 3 colunas.
// Uso: servidor na porta 8080 e  node tests/e2e-tipos-de-tela.mjs [--fotos]   (fotos em ferramentas/saida/fotos-tipos-de-tela/)
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-tipos-de-tela/', import.meta.url).pathname;
const TAMANHOS = [
  { nome: 'mini', w: 280, h: 653 }, { nome: 'pequeno', w: 320, h: 568, letra: 'maior' }, { nome: 'grande', w: 430, h: 932 },
  { nome: 'deitado pequeno', w: 667, h: 375, deitado: true }, { nome: 'deitado', w: 844, h: 390, deitado: true },
  { nome: 'deitado, letra muito grande', w: 844, h: 390, deitado: true, letra: 'maior' },
  { nome: 'tablet', w: 820, h: 1180 }, { nome: 'notebook', w: 1366, h: 650, colunas: true },
  { nome: 'monitor', w: 1920, h: 1080, colunas: true, grande: true }
];
const TELAS = ['home', 'mapa', 'praticar', 'olimpiadas/obmep', 'fazer-olimpiada/obmep/simulado/1', 'estudar', 'perfil', 'loja', 'configuracoes', 'tabelas', 'jogos', 'labs/equacao'];
const TIPOS = ['multipla_escolha', 'numerica', 'verdadeiro_falso', 'ordenar', 'ligar_pares', 'analise_erro', 'calculo_guiado'];

const { ok, estado } = conferidor();
const browser = await chromium.launch();
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const manifesto = JSON.parse(readFileSync(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
ok(manifesto.orientation === 'any', 'app instalado pode girar');

const caixa = (page, sel) => page.locator(sel).first().boundingBox();
const vaza = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

async function conferirQuestao(P, t, q, foto) {
  const { page } = P;
  const plano = [q, q].map((x) => ({ questao_id: x.id, origem: 'treino', habilidade: x.id.split('_')[0], nivel: 1 }));
  await P.gravar('config', [{ key: 'sessao_atual', value: { id: `s_${q.id}`, tipo: 'treino', data: '2027-02-15', plano, itens: [],
    corrente: plano[0], habilidade_atual: plano[0].habilidade, xp_ganho: 0, moedas_ganhas: 0, dominadas: [], medalhas: [], exibida_em: Date.now() } }]);
  await page.evaluate(() => { location.hash = '#/home'; });
  await page.waitForSelector('.trilha-topo');
  await page.evaluate(() => { location.hash = '#/pratica'; });
  await page.waitForSelector(`.card--questao[data-formato="${q.tipo}"]`);
  await page.evaluate(() => document.fonts.ready);
  await foto(`questao-${q.tipo}`);
  const onde = `${t.nome}, ${q.tipo}`;
  ok(await vaza(page) <= 0, `${onde}: sem rolagem para o lado`);
  const enunciado = await caixa(page, '.enunciado-linha');
  const resposta = await caixa(page, '.card--questao > :is(.alternativas, .digitada, [data-novo])');
  const aoLado = resposta.x >= enunciado.x + enunciado.width;
  ok(aoLado === Boolean(t.deitado || (t.colunas && (q.figura || q.imagem))), `${onde}: resposta ${aoLado ? 'ao lado do' : 'embaixo do'} enunciado`);
  if (t.deitado && !t.letra && ['multipla_escolha', 'numerica'].includes(q.tipo)) {
    const fim = await caixa(page, q.tipo === 'numerica' ? '.tecla[data-tecla="0"]' : '.alternativas');
    ok(fim.y + fim.height <= t.h, `${onde}: a resposta inteira cabe sem rolar (termina em ${Math.round(fim.y + fim.height)} de ${t.h})`);
  }
  if (t.deitado && q.tipo === 'numerica') {
    const [visor, botao] = [await caixa(page, '#digitado'), await caixa(page, '#conferir')];
    ok(Math.abs(visor.y - botao.y) < 8 && botao.x > visor.x, `${onde}: "Conferir" ao lado da resposta`);
  }
}

async function conferirTamanho(t) {
  const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: t.w, height: t.h }, colorScheme: t.letra ? 'dark' : 'light' });
  const { page } = P;
  await P.abrir(); await P.cadastrar('Aluno Telas');
  if (t.letra) await page.evaluate(async (l) => { document.documentElement.dataset.letra = l; }, t.letra);
  const foto = (nome) => FOTOS && page.screenshot({ path: `${PASTA}${t.nome.replace(/\W+/g, '-')}-${nome.replace('/', '-')}.png` });
  for (const tela of TELAS) {
    await page.evaluate(async (h) => { document.querySelector('#conteudo').velha = true; (await import('./js/router.js')).navegar(h); }, tela);
    await page.waitForFunction(() => { const c = document.querySelector('#conteudo'); return !c.velha && c.children.length && !c.querySelector('.estado--carregando, .carregando'); });
    await page.waitForTimeout(250);
    await foto(tela);
    ok(await vaza(page) <= 0, `${t.nome}, ${tela}: sem rolagem para o lado`);
    if (tela !== 'home' && tela !== 'perfil') continue;
    const barra = await caixa(page, '.barra-inferior');
    if (t.deitado) {
      const conteudo = await caixa(page, '#conteudo');
      ok(barra.x === 0 && barra.width < 100 && barra.height === t.h && conteudo.x >= barra.width, `${t.nome}, ${tela}: menu na lateral, sem cobrir a tela`);
    } else ok(Math.abs(barra.y + barra.height - t.h) < 2 && barra.width === t.w, `${t.nome}, ${tela}: menu embaixo`);
    if (t.grande && tela === 'perfil') {
      const colunas = await page.evaluate(() => getComputedStyle(document.querySelector('.grade-2')).gridTemplateColumns.split(' ').length);
      ok(colunas === 3, `${t.nome}, perfil: 3 colunas`);
    }
  }
  const banco = await P.ler('questoes_hab');
  for (const tipo of TIPOS) {
    const doTipo = banco.filter((q) => q.tipo === tipo);
    await conferirQuestao(P, t, doTipo.find((q) => q.figura) || doTipo[0], foto);
  }
  if (t.deitado) {
    await page.evaluate((id) => { location.hash = `#/licao/${id}`; }, (await P.ler('licoes_hab'))[0].id);
    await page.waitForSelector('.navegacao-licao');
    await foto('licao');
    const nav = await caixa(page, '.navegacao-licao');
    ok(nav.height <= 72 && await page.locator('.app-topo:visible').count() === 0, `${t.nome}, lição: barra baixa e sem o título, sobra leitura (barra de ${Math.round(nav.height)} px)`);
  }
  ok(P.erros.length === 0, `${t.nome}: sem erros no console${P.erros.length ? `: ${P.erros[0]}` : ''}`);
  await P.ctx.close();
}

// Três filas ao mesmo tempo: cada tamanho é um aparelho separado
const fila = [...TAMANHOS];
await Promise.all([1, 2, 3].map(async () => { while (fila.length) await conferirTamanho(fila.shift()); }));

await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s).` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
