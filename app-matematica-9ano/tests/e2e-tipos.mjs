// Etapa 6: os tipos novos de questão na tela (ordenar, ligar pares, lacuna, análise do erro, cálculo guiado).
// Monta cada questão direto no navegador (sem banco) e confere o que o aluno vê e faz. Servidor na porta 8080.
import { chromium, URL_APP, conferidor } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
const erros = [];
page.on('pageerror', (e) => erros.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
await page.goto(URL_APP + 'index.html?x=' + Date.now());
await page.waitForSelector('#continuar:visible, #nome:visible'); // o app terminou de abrir: só então o teste troca a página

const rodar = (q, acao) => page.evaluate(async ([questao, passos]) => {
  const ui = await import('./js/ui/questao-ui.js');
  const av = await import('./js/motor/avaliar.js');
  document.body.innerHTML = '<main id="t"></main>';
  const t = document.getElementById('t');
  t.innerHTML = ui.corpoQuestao(questao);
  let recebido;
  ui.ligarQuestao(t, questao, async (bruto) => { recebido = bruto; const r = av.avaliarResposta(questao, bruto); if (!r.lida) return false; ui.marcarCorrecao(t, questao, bruto, r.correta, av.respostaCerta(questao)); return true; });
  const ler = () => ({ html: t.innerHTML, texto: t.innerText, recebido });
  window.__t = t; window.__ler = ler;
  return ler();
}, [q, acao]);

// ordenar
const ord = { id: 'e_ord', tipo: 'ordenar', enunciado: 'Ordene.', correta: ['1', '2', '3'] };
let r = await rodar(ord);
ok((r.html.match(/ordenar__item"/g) || []).length === 3, 'ordenar: 3 itens na tela');
const lerVoz = () => page.evaluate(async () => (await import('./js/ui/voz.js')).textoDaArea(document.getElementById('t')));
const voz1 = await lerVoz();
ok(/Itens para ordenar/.test(voz1) && ['1', '2', '3'].every((n) => voz1.includes(n)), 'ordenar: a voz lê o enunciado e os itens');
ok(!/Sobe|Desce/.test(r.texto) && r.html.includes('<svg'), 'ordenar: setas em SVG, sem texto Sobe/Desce');
await page.click('#confirmar-tipo');
r = await page.evaluate(() => window.__ler());
ok(r.recebido && r.recebido.length === 3, 'ordenar: enviou a lista');
ok(/ordenar__item--(certo|errado)/.test(r.html), 'ordenar: itens pintados depois de corrigir');
ok(await page.locator('.ordenar button:not(:disabled)').count() === 0, 'ordenar: botões travados depois de corrigir');

// ordenar: subir/descer
await rodar({ ...ord, id: 'e_ord2', correta: ['a', 'b', 'c'] });
const antes = await page.$$eval('.ordenar__item', (l) => l.map((x) => x.dataset.val));
ok(antes.join() !== 'a,b,c', 'ordenar: não começa na ordem certa');
await page.locator('.ordenar__item').first().locator('[data-dir="1"]').click(); // descer também funciona
for (let i = 0; i < 8; i += 1) {
  const pos = await page.$$eval('.ordenar__item', (l) => l.map((x) => x.dataset.val));
  if (pos.join() === 'a,b,c') break;
  const j = pos.findIndex((v, k) => v !== 'abc'[k]);
  const quem = 'abc'[j];
  const onde = pos.indexOf(quem);
  await page.locator('.ordenar__item').nth(onde).locator('[data-dir="-1"]').click();
}
await page.click('#confirmar-tipo');
r = await page.evaluate(() => window.__ler());
ok(r.recebido.join() === 'a,b,c', 'ordenar: dá para acertar subindo itens');

// ligar pares
const par = { id: 'e_par', tipo: 'ligar_pares', enunciado: 'Ligue.', correta: [['x+1=3', '2'], ['2x=8', '4']] };
await rodar(par);
ok(await page.locator('#confirmar-tipo').isDisabled(), 'ligar pares: conferir desligado enquanto falta escolher');
await page.selectOption('#par-0', '2');
await page.selectOption('#par-1', '4');
ok(!(await page.locator('#confirmar-tipo').isDisabled()), 'ligar pares: conferir liga quando tudo foi escolhido');
await page.click('#confirmar-tipo');
r = await page.evaluate(() => window.__ler());
ok(JSON.stringify(r.recebido) === JSON.stringify([['x+1=3', '2'], ['2x=8', '4']]) && !r.html.includes('--errado'), 'ligar pares: acerto confere e pinta certo');

ok(/Itens: .*Opções para ligar: /.test(await lerVoz()), 'ligar pares: a voz lê os itens e as opções');

// lacuna (letras A a D, como a múltipla)
await rodar({ id: 'e_lac', tipo: 'lacuna', enunciado: '2 + ___ = 6', alternativas: ['2', '4', '6', '8'], correta: 'B', explicacao_alternativas: { A: 'x', C: 'y', D: 'z' } });
ok((await page.locator('.alternativa__letra').allTextContents()).join('') === 'ABCD', 'lacuna: opções A a D');
await page.click('.alternativa[data-valor="B"]');
ok(await page.locator('.alternativa--correta').count() === 1, 'lacuna: alternativa certa pintada');

// análise do erro
await rodar({ id: 'e_ana', tipo: 'analise_erro', enunciado: 'Ache o erro.', linhas: ['2x = 6', 'x = 6 - 2', 'x = 4'], correta: 2 });
await page.click('.alternativa[data-valor="1"]');
ok(await page.locator('.alternativa--errada').count() === 1 && await page.locator('.alternativa--correta').count() === 1, 'análise do erro: linha errada e linha certa pintadas');

// cálculo guiado
await rodar({ id: 'e_gui', tipo: 'calculo_guiado', enunciado: 'Resolva.', passos: ['1º', '2º'], correta: ['3/4', '2'] });
ok(await page.locator('#confirmar-tipo').isDisabled(), 'cálculo guiado: conferir desligado com campo vazio');
await page.fill('#passo-0', 'abc'); await page.fill('#passo-1', '2');
await page.click('#confirmar-tipo');
r = await page.evaluate(() => window.__ler());
ok(!(await page.locator('#confirmar-tipo').isDisabled()) && !r.html.includes('visor--'), 'cálculo guiado: texto que não é número não corrige nem trava');
await page.fill('#passo-0', '0,75');
await page.click('#confirmar-tipo');
ok(await page.locator('.passo-inp:disabled').count() === 2, 'cálculo guiado: 0,75 vale 3/4 e trava os campos');

ok(erros.length === 0, `sem erros no console${erros.length ? ': ' + erros[0] : ''}`);
await browser.close();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
