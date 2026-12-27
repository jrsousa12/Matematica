// Ponta a ponta das telas de coleção e estudo do Perfil e dos Jogos: Álbum de figurinhas (F7.5), Flashcards (F4.3),
// Materiais extras (Em casa, Comparar, Passo a passo, Diário) e os 12 Laboratórios interativos (Etapa 9).
// Uso: servidor na porta 8080 e  node tests/e2e-colecao.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
const texto = (sel) => page.textContent(sel);
await P.abrir(); await P.cadastrar('Aluna Coleção');

// Álbum: uma habilidade dominada cola a figurinha; o detalhe abre e leva à habilidade.
await P.gravar('dominio_habilidade', [{ habilidade: '9N1.5', ultimas: [true, true, true], total: 10, acertos_total: 9,
  situacao: 'dominada', medalha: 'ouro' }]);
await P.abrir('#/perfil');
await page.click('a[href="#/album"]');
await page.waitForSelector('.album-grade');
ok(/1 de \d+ coladas/.test(await texto('.card')), 'álbum: o resumo conta 1 figurinha colada');
ok(await page.locator('.figurinha--colada').count() === 1, 'álbum: só a figurinha da habilidade dominada está colada');
ok(await page.locator('[data-bimestre="1"] .figurinha').count() > 1, 'álbum: o 1º bimestre mostra as figurinhas que faltam');
ok(await page.locator('.figurinha--colada img').evaluate(async (i) => { await i.decode(); return i.naturalWidth > 0; }), 'álbum: a figurinha colada mostra o desenho');
ok(await page.locator('.figurinha--colada .niveis--sim').count() === 3, 'álbum: medalha de ouro mostra os 3 pontinhos');
await page.click('.figurinha--colada');
await page.waitForSelector('.modal');
ok(/Você tem todos os acabamentos!/.test(await texto('.modal')) && await page.locator('[data-acabamento=metalico][aria-pressed=true]').count() === 1, 'álbum: com ouro, o detalhe abre no Metálico com tudo liberado');
const antes = await page.locator('.album-grade .figurinha--colada img').getAttribute('src');
await page.click('[data-acabamento=vibrante]');
ok(await page.locator('.album-grade .figurinha--colada img').getAttribute('src') !== antes, 'álbum: escolher outro acabamento troca a figurinha na grade');
await page.click('.modal [data-fechar]');
ok(await page.locator('.modal').count() === 0, 'álbum: "Fechar" fecha o detalhe');
await page.locator('.figurinha--falta').first().click();
ok(/Ainda faltando/.test(await texto('.modal')), 'álbum: figurinha que falta explica como colar');
await page.click('.modal [data-ir]');
await page.waitForTimeout(500);
ok(page.url().includes('#/habilidade/') && await page.locator('.modal').count() === 0, 'álbum: "Ir para habilidade" abre a habilidade');

// Flashcards: virar, próxima, "Já sei" e filtro por bimestre.
await P.abrir('#/praticar');
await page.click('a[href="#/flashcards"]');
await page.waitForSelector('#fc-carta');
const conta = () => texto('#fc-conta');
const face = () => page.locator('.flashcard__face[aria-hidden="false"]').innerText();
ok(/Carta 1 de 12/.test(await conta()), 'flashcards: começa na carta 1 de 12');
const frente = await face();
ok(/Pergunta/i.test(frente) && await page.locator('#fc-prox:visible, #fc-sei:visible').count() === 0, 'flashcards: antes de virar, só dá para virar');
await page.click('#fc-virar'); await page.waitForTimeout(800);
ok(/Resposta/i.test(await face()) && await page.locator('#fc-prox:visible, #fc-sei:visible').count() === 2 && !await page.locator('#fc-virar').isVisible(), 'flashcards: o botão vira a carta, mostra a resposta e os 2 botões');
ok(await page.$eval('.flashcard__miolo', (e) => getComputedStyle(e).transform.startsWith('matrix3d(-1')), 'flashcards: a carta girou meia volta');
await page.click('#fc-carta');
ok(await face() === frente, 'flashcards: tocar na carta volta à pergunta');
const passar = async (id) => { await page.click('#fc-carta'); await page.click(id); };
await passar('#fc-prox');
ok(/Carta 2 de 12/.test(await conta()) && /Pergunta/i.test(await face()), 'flashcards: "Próxima carta" avança e começa pela pergunta');
await passar('#fc-sei');
ok(/Carta 3 de 12/.test(await conta()), 'flashcards: "Já sei" também avança');
await page.click('[data-bim="3"]');
ok(/3º Bimestre · Carta 1 de 3/.test(await conta()), 'flashcards: o filtro do 3º bimestre mostra só as 3 cartas dele');
for (let i = 0; i < 3; i++) await passar('#fc-prox');
ok(/Carta 1 de 3/.test(await conta()), 'flashcards: depois da última volta à primeira');
await page.click('[data-bim="0"]'); await passar('#fc-prox');
ok(/Carta 2 de 12 · Já sei/.test(await conta()), 'flashcards: a carta marcada mostra "Já sei"');
await page.emulateMedia({ reducedMotion: 'reduce' });
ok(await page.$eval('.flashcard__miolo', (e) => getComputedStyle(e).transitionDuration) === '0s', 'flashcards: com "reduzir movimento", troca sem girar');
await page.emulateMedia({ reducedMotion: 'no-preference' });

// Materiais extras: as 4 abas, "Fiz!" e o diário guardados no aparelho.
await P.abrir('#/estudar');
await page.click('a[href="#/extras"]');
await page.waitForSelector('[data-fiz]');
ok(await page.locator('[data-fiz]').count() === 4, 'extras: "Em casa" lista 4 atividades');
await page.click('[data-fiz="a1"]');
await page.waitForTimeout(300);
ok(await page.locator('[data-fiz]').count() === 3 && /Feita em/.test(await texto('.pilha')), 'extras: "Fiz!" marca a atividade como feita');
await page.click('[data-aba="comparar"]'); await page.waitForTimeout(250);
ok(/Juros Simples × Compostos/.test(await texto('.pilha')), 'extras: "Comparar" mostra os pares de conceitos');
await page.click('[data-aba="contas"]'); await page.waitForTimeout(250);
ok(await page.locator('ol li').count() >= 9, 'extras: "Passo a passo" mostra as contas em etapas');
await page.click('[data-aba="diario"]'); await page.waitForTimeout(250);
await page.click('#d-salvar');
ok(await page.locator('.card').count() === 1, 'extras: anotação vazia não é salva');
await page.fill('#d-txt', 'Aprendi a regra de três.');
await page.click('#d-salvar');
await page.waitForTimeout(300);
ok(/Aprendi a regra de três\./.test(await texto('.pilha')), 'extras: o diário mostra a anotação salva');
const diario = (await P.ler('config', 'diario_aluno'))?.value;
ok(diario?.length === 1 && (await P.ler('config', 'atividades_casa'))?.value?.a1, 'extras: diário e atividade ficam guardados no banco');

// Laboratórios: os 12 abrem pela tela de Jogos e cada um responde ao toque.
const palco = () => texto('#lab-palco');
const deslizar = (sel, v) => page.$eval(sel, (el, x) => { el.value = x; el.dispatchEvent(new Event('input')); }, String(v));
await P.abrir('#/jogos/labs');
await page.click('a[href="#/labs/porcentagem"]');
await page.waitForSelector('#lab-palco [data-tp]');
ok(/Resultado: R\$ 80,00/.test(await palco()), 'lab porcentagem: 20% de desconto em R$ 100 dá R$ 80,00');
await page.fill('#pv', '200'); await page.fill('#pt', '10');
await page.click('[data-tp="acr"]');
ok(/R\$ 220,00/.test(await palco()), 'lab porcentagem: acréscimo de 10% em R$ 200 dá R$ 220,00');
await page.click('[data-tp="jur"]');
ok(/R\$ 242,00/.test(await palco()), 'lab porcentagem: juros de 2 meses a 10% dão R$ 242,00');
let explorador = 0; // no 6º jogo ou laboratório usado abre a janela da conquista: fecha e segue
await page.addLocatorHandler(page.locator('.modal [data-nova=explorador]'), async () => { explorador += 1; await page.click('.modal [data-f]'); });
const lab = async (id) => { await page.click(`[data-lab="${id}"]`); await page.waitForTimeout(100); };
await lab('pizza');
await deslizar('#l-d', 3); await deslizar('#l-n', 3);
ok(/3\/3 = 100%/.test(await palco()) && await page.locator('#lab-palco svg').count() === 1, 'lab pizza: muda partes e total e desenha a pizza');
await lab('mercadinho');
await page.click('[data-i="3"]');
ok(/Gasto: R\$ 40,00 \(passou!\)/.test(await palco()), 'lab mercadinho: passar do orçamento avisa');
await page.click('[data-i="0"]');
ok(/sobram R\$ 8,00/.test(await palco()), 'lab mercadinho: tirar um item mostra o troco');
await lab('medidas');
await page.fill('#mk', '2');
ok(/2\.000 m/.test(await palco()) && /2\.00 x 10\^3 m/.test(await palco()), 'lab medidas: 2 km = 2.000 m = 2,00 x 10^3');
await lab('cartesiano');
await deslizar('#px', -3); await deslizar('#py', 4);
ok(/\(-3, 4\)/.test(await palco()), 'lab plano cartesiano: o ponto segue os controles');
await lab('equacao');
for (let i = 0; i < 3; i++) await page.click('#eq-prox');
ok(/x = 8 \/ 2 = 4/.test(await palco()) && /Reiniciar/.test(await palco()), 'lab equação: chega ao último passo');
await page.click('#eq-prox');
ok(/2x \+ 6 = 14/.test(await palco()), 'lab equação: "Reiniciar" volta ao começo');
await lab('espaco');
await page.click('[data-ev="0"]'); await page.click('[data-ev="1"]'); await page.click('[data-ev="1"]');
ok(/1\/4 marcados/.test(await palco()), 'lab espaço amostral: marca e desmarca resultados');
await lab('sorte');
await page.click('#l1'); await page.click('#l20');
ok(/Lançamentos: 21/.test(await palco()), 'lab sorte: 1 + 20 lançamentos');
await lab('funcao');
await deslizar('#fa', 2); await deslizar('#fb', -1); await deslizar('#fc', 1);
ok(/f\(x\) = 1x² \+ 2x \+ -1/.test(await palco()), 'lab função: a fórmula segue os controles');
await lab('queme');
await page.click('[data-r="Reta"]');
ok(/Quase!/.test(await palco()), 'lab quem é: resposta errada orienta');
await page.click('[data-r="Parábola"]');
ok(/Correto!/.test(await palco()), 'lab quem é: resposta certa confirma');
await lab('sequencia');
for (let i = 0; i < 3; i++) await page.click('#sq-p');
ok(await page.locator('#lab-palco ol li').count() === 4 && /Recomeçar/.test(await palco()), 'lab sequência: revela as 4 etapas');
await page.click('#sq-p');
ok(await page.locator('#lab-palco ol li').count() === 1, 'lab sequência: "Recomeçar" volta à primeira');
await lab('barras');
ok(/Média dos 4 valores: 5\.8/.test(await palco()), 'lab barras: média dos valores iniciais');
await page.click('#br-sort');
ok(await page.locator('#lab-palco svg').count() === 1 && /Média dos 4 valores/.test(await palco()), 'lab barras: sortear redesenha');
ok(explorador === 1, `labs: a conquista Explorador aparece uma vez só (${explorador})`);
ok(await page.locator('.lab-card--ativo').count() === 1, 'labs: só o laboratório aberto fica marcado');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'labs: sem rolagem para o lado no celular');

ok(P.erros.length === 0, `nenhum erro no console${P.erros.length ? `: ${P.erros[0]}` : ''}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s).` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
