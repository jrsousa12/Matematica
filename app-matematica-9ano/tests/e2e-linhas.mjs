// Ponta a ponta do contorno fino: em cada tela, todo botão e todo link que se toca tem contorno visível, com a linha fina
// (1,5 px, nunca mais de 2); no alto contraste, 4 px. Ficam de fora só as peças da lista FORA (prévia aprovada em 28/12/2026).
// Uso: servidor na porta 8080 e  node tests/e2e-linhas.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const TELAS = ['home', 'mapa', 'praticar', 'praticar/relampago', 'praticar/simulado', 'olimpiadas', 'olimpiadas/obmep', 'fazer-olimpiada/obmep/contagem', 'fazer-olimpiada/obmep/simulado/1', 'estudar', 'perfil', 'loja', 'configuracoes', 'caderno', 'glossario',
  'colinhas', 'tabelas', 'colecao', 'colecao/trofeus', 'colecao/selos', 'colecao/conquistas', 'colecao/acessorios', 'album', 'cartas', 'ranking', 'jogos', 'labs', ...['pizza', 'porcentagem', 'mercadinho', 'medidas', 'cartesiano', 'equacao', 'espaco', 'sorte', 'funcao', 'queme', 'sequencia', 'barras'].map((l) => `labs/${l}`), 'flashcards', 'extras', 'habilidade/9N1.5'];
const FORA = '.barra-inferior *, .app-topo *, .story, .trilha-mascote, .no, .no__balao, .trilha-faixa--botao, .avatar-perfil, .nivel-perfil__brasao, .chave, .apar__cor, .flashcard'; // desenhos, amostras de cor e a trilha; no flashcard a linha está na face

const semLinha = (fora) => {
  const ruins = new Set();
  let medidos = 0;
  for (const el of document.querySelectorAll('button, a[href], [role=button]')) {
    const r = el.getBoundingClientRect();
    if (el.matches(fora) || !r.width || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const s = getComputedStyle(el), alfa = Number((s.borderTopColor.match(/[\d.]+/g) || [])[3] ?? 1);
    const dentro = el.querySelector('.ver'); // cartão grande com o botão escrito dentro
    medidos += 1;
    const grossa = parseFloat(getComputedStyle(dentro || el).borderTopWidth) > 2; // o selecionado pode ir a 2
    if (grossa || !dentro && (parseFloat(s.borderTopWidth) < 1 || s.borderTopStyle === 'none' || (/^(rgba|color)/.test(s.borderTopColor) && alfa < 0.3))) ruins.add(`${el.tagName}.${el.className?.baseVal ?? el.className}: ${el.textContent.trim().slice(0, 18)}`);
  }
  return { medidos, ruins: [...ruins] };
};

async function rodar(tema) {
  const P = await novaPessoa(browser, '2027-02-15', { colorScheme: tema });
  const { page } = P;
  let total = 0;
  const conferir = async (nome) => { const r = await page.evaluate(semLinha, FORA); total += r.medidos; ok(!r.ruins.length, `${tema}, ${nome}: ${r.medidos} peças ${r.ruins.join(' | ')}`); };
  const ir = async (t) => {
    await page.evaluate(async (h) => { document.querySelector('#conteudo').insertAdjacentHTML('beforeend', '<i class="tela-velha"></i>'); (await import('./js/router.js')).navegar(h); }, t);
    await page.waitForFunction(() => { const c = document.querySelector('#conteudo'); return c.childElementCount && !c.querySelector('.tela-velha, .estado--carregando'); });
    await page.waitForTimeout(250);
  };
  const linha = (sel) => page.locator(sel).first().evaluate((e) => parseFloat(getComputedStyle(e).borderTopWidth));
  await P.abrir(); await P.cadastrar('Lia Linha'); await P.fecharBaus();
  for (const t of TELAS) {
    await ir(t);
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    await conferir(t);
  }
  await ir('flashcards'); const face = await linha('.flashcard__face'); ok(face >= 1 && face <= 2, `${tema}: flashcard com linha fina`);
  await ir('habilidade/9N1.5');
  await page.click('#treinar'); await page.waitForSelector('[data-formato]'); await conferir('questão');
  await P.responder(true); await conferir('correção'); await page.click('#proxima'); await page.waitForSelector('#proxima', { state: 'detached' });
  await conferir('questão com "Anterior"');
  await ir('configuracoes'); await page.locator('.botao', { hasText: 'Zerar' }).last().click(); await page.waitForSelector('[data-acao=fechar]'); await conferir('janela com "Cancelar"');
  ok(total > 200, `${tema}: ${total} peças medidas ao todo`);
  const fina = await linha('[data-acao=fechar]'); ok(fina >= 1 && fina <= 2, `${tema}: linha fina (${fina})`);
  await page.click('[data-acao=fechar]');
  const traco = async () => await page.evaluate(() => [...document.querySelectorAll('nav svg.ilustra [style*="--traco-peca"]')].map((e) => parseFloat(getComputedStyle(e).strokeWidth)).reduce((a, b) => Math.max(a, b), 0));
  const fino = await traco();
  ok(fino > 0.9 && fino <= 1.44, `${tema}: desenho dos ícones com linha fina (${fino})`);
  await page.evaluate(() => { document.documentElement.dataset.contraste = 'alto'; });
  ok(Math.abs(await traco() - fino / 0.6) < 0.01, `${tema}: no alto contraste o desenho dos ícones volta à linha grossa`);
  ok(await linha('.meta-barra button') === 4, `${tema}: no alto contraste a linha continua grossa`);
  ok(P.erros.length === 0, `${tema}: sem erros na página ${P.erros.join(' | ')}`);
}

try { await Promise.all([rodar('light'), rodar('dark')]); } finally { await browser.close(); }
console.log(estado.falhas ? `\n${estado.falhas} falha(s).` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
