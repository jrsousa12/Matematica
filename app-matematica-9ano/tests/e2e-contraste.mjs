// Ponta a ponta do contraste: abre as telas nos temas claro e escuro e acusa texto quase da cor do fundo (menos de 3 para 1).
// Só mede texto sobre fundo de cor lisa; sobre o céu (degradê) ou imagem, não mede. Peça desligada ou apagada de propósito fica fora.
// Uso: servidor na porta 8080 e  node tests/e2e-contraste.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const TELAS = ['home', 'mapa', 'praticar', 'contas', 'fazer-contas', 'olimpiadas', 'olimpiadas/olitef', 'fazer-olimpiada/obmep/contagem', 'fazer-olimpiada/obmep/simulado/1', 'estudar', 'perfil', 'loja', 'configuracoes', 'caderno', 'glossario', 'colinhas', 'tabelas',
  'album', 'cartas', 'ranking', 'jogos', 'labs', 'labs/pizza', 'labs/porcentagem', 'labs/mercadinho', 'labs/medidas', 'labs/cartesiano', 'labs/equacao', 'labs/espaco', 'labs/sorte', 'labs/funcao', 'labs/queme', 'labs/sequencia', 'labs/barras', 'flashcards', 'extras', 'sobre', 'adicionar-aluno', 'pratica/missao'];

const medir = () => {
  const cor = (t) => { const v = (t.match(/[\d.]+/g) || []).map(Number); return { rgb: v.slice(0, 3), a: v[3] ?? 1 }; };
  const luz = (rgb) => { const [r, g, b] = rgb.map((c) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const fundoDe = (el) => { // cor lisa atrás do texto, ou null com degradê, imagem ou transparência no meio
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none' || Number(s.opacity) < 1) return null;
      const c = cor(s.backgroundColor);
      if (c.a === 1) return c.rgb;
      if (c.a > 0) return null;
    }
    return null;
  };
  const ruins = [];
  let medidos = 0;
  for (const el of document.querySelectorAll('body *')) {
    const texto = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join('');
    if (!texto || el.closest('svg, [disabled], .sr, script, noscript') || !el.getClientRects().length) continue;
    const s = getComputedStyle(el);
    const fundo = fundoDe(el);
    if (!fundo || s.visibility === 'hidden') continue;
    const [a, b] = [luz(cor(s.color).rgb), luz(fundo)].sort((x, y) => y - x);
    medidos += 1;
    if ((a + 0.05) / (b + 0.05) < 3) ruins.push(`${el.className || el.tagName}: "${texto.slice(0, 30)}" ${((a + 0.05) / (b + 0.05)).toFixed(1)}`);
  }
  return { medidos, ruins: [...new Set(ruins)] };
};

async function rodar(tema) {
  const P = await novaPessoa(browser, '2027-02-15', { colorScheme: tema });
  const { page } = P;
  const conferir = async (nome) => {
    const r = await page.evaluate(medir);
    ok(r.ruins.length === 0, `${tema}, ${nome}: ${r.medidos} textos medidos ${r.ruins.slice(0, 6).join(' | ')}`);
    return r;
  };
  await P.abrir();
  await page.waitForSelector('#continuar:visible'); await conferir('abertura');
  await page.click('#continuar'); await page.fill('#nome', 'Lys Teste'); await page.check('input[name=aceite]'); await conferir('cadastro');
  await page.click('button[type=submit]'); await page.waitForSelector('#comecar:visible'); await conferir('astronauta');
  await page.click('#comecar'); await page.waitForSelector('.tour__balao');
  ok((await conferir('guia do astronauta')).medidos >= 2, `${tema}, guia: o balão foi medido`);
  await page.click('#pular-tour'); await page.waitForSelector('.trilha-topo');
  for (const t of TELAS) {
    // Marca a tela velha e só mede quando ela sumiu, o "Carregando..." acabou e a tela nova parou de mudar.
    await page.evaluate(async (h) => { document.querySelector('#conteudo').innerHTML = '<i class="tela-velha"></i>'; (await import('./js/router.js')).navegar(h); }, t);
    await page.waitForFunction(() => {
      const c = document.querySelector('#conteudo');
      if (!c.children.length || c.querySelector('.tela-velha, .estado--carregando')) return false;
      const agora = `${c.querySelectorAll('*').length} ${c.innerText.length}`;
      const igual = window.telaAntes === agora;
      window.telaAntes = agora;
      return igual;
    }, undefined, { polling: 250, timeout: 25000 });
    ok((await conferir(t)).medidos >= 3, `${tema}, ${t}: a tela pronta foi medida`);
  }
  // Minha coleção: todo texto dos prêmios precisa estar sobre cor lisa e ser medido.
  for (const [tela, sel, minimo] of [['colecao', '#t-colecao', 12], ['colecao/conquistas', '#sec-conquistas', 60], ['colecao/selos', '#sec-selos', 10], ['colecao/trofeus', '#sec-trofeus', 8]]) {
    await page.evaluate(async (t) => { (await import('./js/router.js')).navegar(t); }, tela);
    await page.waitForSelector(sel);
    const { medidos } = await conferir(tela);
    ok(medidos >= minimo, `${tema}, ${tela}: textos medidos (${medidos})`);
  }
  // Celular compartilhado: com 2 alunos, "Sair deste celular"; depois, "Quem vai estudar?", a senha e "Esqueci a senha".
  await page.evaluate(() => localStorage.setItem('mat9_alunos', JSON.stringify([1, 2].map((n) => ({ n, nome: `Aluno ${n}`, sal: 's', senha: 'h' })))));
  const passo = async (fazer, seletor, nome) => { await fazer(); await page.waitForSelector(seletor); await conferir(nome); };
  await passo(() => page.evaluate(() => { location.hash = '#/sair-do-celular'; }), '[data-acao=apagar]', 'sair do celular');
  await passo(() => page.click('[data-acao=cancelar]'), '.perfil-sair', 'perfil com 2 alunos');
  await passo(() => page.click('#trocar-aluno'), '[data-aluno="1"]', 'quem vai estudar');
  await passo(() => page.click('[data-aluno="1"]'), '[data-acao=esqueci]', 'senha');
  await passo(() => page.click('[data-acao=esqueci]'), '#form-esqueci', 'esqueci a senha');
  await page.evaluate(async () => { (await import('./js/ui/comum.js')).toast('Aviso rápido de teste'); });
  const aviso = await page.evaluate(medir);
  ok(await page.locator('.aviso-toast').isVisible() && !aviso.ruins.some((r) => /aviso-toast/.test(r)), `${tema}, aviso rápido legível`);
  await P.ctx.close();
}

await Promise.all([rodar('light'), rodar('dark')]);
await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
