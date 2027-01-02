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
const noPerfil = (await texto('#cartao-colecao')).match(/(\d+) de (\d+)/).slice(1).map(Number);
await page.click('#cartao-colecao a[href="#/colecao"]');
await page.waitForSelector('#t-colecao');
const pecas = await page.$$eval('[data-colecao]', (l) => l.map((e) => [e.dataset.colecao, ...e.querySelector('.suave').textContent.match(/\d+/g).map(Number)]));
ok(pecas.map((p) => p[0]).join() === 'figurinhas,cartas,trofeus,selos,conquistas,acessorios' && pecas[0][1] === 1, `coleção: 6 peças, com 1 figurinha (${pecas})`);
ok(noPerfil.join() === [1, 2].map((i) => pecas.reduce((n, p) => n + p[i], 0)).join(), `Perfil: o cartão soma as 6 peças (${noPerfil})`);
ok(await page.locator('#t-colecao > [data-perto]').count() === 1, 'coleção: "Mais perto" no alto');
ok(await page.locator('.colecao-peca .barra-progresso').count() === 6 && await page.locator('#topo-voltar').isVisible(), 'coleção: barras e a seta de voltar');
await page.click('[data-colecao=figurinhas]');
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

// Laboratórios: cada um abre e o 1º toque conta como usado; a conquista aparece uma vez só (o resto está nos e2e-labs*.mjs)
await P.abrir('#/jogos/labs');
let explorador = 0; // no 6º jogo ou laboratório usado abre a janela da conquista: fecha e segue
await page.addLocatorHandler(page.locator('.modal [data-nova=explorador]'), async () => { explorador += 1; await page.click('.modal [data-f]'); });
const ids = await page.$$eval('[data-lab]', (l) => l.map((a) => a.dataset.lab));
for (const id of ids) {
  await page.evaluate((x) => { location.hash = `#/labs/${x}`; }, id);
  await page.waitForSelector(`#lab-folha [data-lab-id="${id}"] button`);
  await page.locator('#lab-palco button:enabled').first().click();
}
await page.waitForFunction(async () => (await (await import('./js/db/conquistas-repo.js')).obterFeitos()).usados.filter((u) => u.startsWith('lab-')).length === 12);
await page.waitForTimeout(400); await page.click('[data-aba=explorar]');
ok(ids.length === 12 && explorador === 1, `labs: os 12 abrem e respondem; a conquista Explorador aparece uma vez só (${explorador})`);

ok(P.erros.length === 0, `nenhum erro no console${P.erros.length ? `: ${P.erros[0]}` : ''}`);

// Internet ruim na primeira abertura: sem cartas, sem conteúdo e sem os desenhos das conquistas, o Perfil e o aviso saem assim mesmo.
const Q = await novaPessoa(browser, '2027-03-01', { serviceWorkers: 'block' });
await Q.page.route(/data\/cartas\.json|ui\/conquistas\.js/, (r) => r.abort());
await Q.abrir(); await Q.cadastrar('Aluno Sem Rede');
await Q.page.evaluate(async () => (await import('./js/db/schema.js')).db.habilidades.clear());
await Q.page.evaluate(() => { location.hash = '#/perfil'; });
await Q.page.waitForSelector('#cartao-colecao');
ok(await Q.page.locator('.colecao-arte').count() === 5 && await Q.page.locator('a[href="#/config"], a[href="#/configuracoes"]').count() > 0, 'sem conteúdo: o Perfil abre, com a coleção e as Configurações');
await Q.gravar('config', [{ key: 'feitos', value: { licoes: ['a', 'b', 'c', 'd'] } }]);
const novas = await Q.page.evaluate(async () => (await import('./js/ui/conquista-aviso.js')).avisarConquistas('licoes', 'e'));
ok(novas >= 1 && /Nova conquista![\s\S]*Leitor atento/.test(await Q.page.innerText('.modal')), `sem os desenhos: a conquista nova é avisada só com o nome (${novas})`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s).` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
