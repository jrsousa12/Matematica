// Ponta a ponta das questões com 5 alternativas (B1, olimpíadas): letras A a E, altura menor, dica que risca 2, tecla E,
// resposta gravada, caderno de erros e a questão de 4 igual à de antes. As questões são gravadas direto no banco.
// Uso: servidor na porta 8080 e  node tests/e2e-cinco.mjs [--fotos]  (fotos em ferramentas/saida/fotos-cinco/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-cinco/', import.meta.url).pathname;
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const DIA = '2027-02-15';
const browser = await chromium.launch();
const P = await novaPessoa(browser, DIA);
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Cinco');

const base = (await P.ler('questoes_hab')).find((q) => q.tipo === 'multipla_escolha' && !q.figura && !q.imagem);
const quatro = { ...base, id: 'cinco_a', dificuldade: 'dificil' };
const cinco = { ...base, id: 'cinco_b', dificuldade: 'dificil', prova: 'obmep', figura: { molde: 'sequencia', dados: { termos: [1, 3, 6], arranjo: 'triangulo', proxima: true } },
  enunciado: 'As figuras seguem sempre o mesmo padrão: cada uma ganha uma fileira a mais. Quantas bolinhas tem a 8ª figura?',
  alternativas: ['24', '28', '45', '64', '36'], correta: 'E', explicacao_alternativas: { A: 'fez 3 × 8.', B: 'é a 7ª figura.', C: 'é a 9ª figura.', D: 'fez 8 × 8.' } };
await P.gravar('questoes_hab', [quatro, cinco]);

async function comecar(q) {
  const plano = [{ questao_id: q.id, origem: 'treino', habilidade: q.habilidade, nivel: 3 }];
  await P.gravar('config', [{ key: 'sessao_atual', value: { id: `s_${q.id}_${Date.now()}`, tipo: 'treino', data: DIA, plano, itens: [], corrente: plano[0],
    habilidade_atual: q.habilidade, xp_ganho: 0, moedas_ganhas: 0, dominadas: [], medalhas: [], exibida_em: Date.now() } }]);
  await P.abrir('#/pratica'); await page.waitForSelector('[data-formato]');
}
const medidas = () => page.evaluate(() => {
  const alts = [...document.querySelectorAll('.alternativa')], r = (e) => e.getBoundingClientRect();
  return { letras: alts.map((a) => a.dataset.valor).join(''), visiveis: alts.map((a) => a.querySelector('.alternativa__letra').textContent).join(''),
    altura: Math.min(...alts.map((a) => a.offsetHeight)), espaco: r(alts[0]).top - r(document.querySelector('.enunciado-linha')).bottom,
    vaza: document.documentElement.scrollWidth > innerWidth };
});
const foto = async (nome) => { if (FOTOS) { await page.waitForTimeout(400); await page.screenshot({ path: `${PASTA}${nome}.png`, fullPage: true }); } };

// ---- 4 alternativas: nada muda
await comecar(quatro);
const m4 = await medidas();
ok(m4.letras === 'ABCD' && m4.altura >= 64, `questão comum: 4 alternativas na altura de sempre (${m4.altura} px)`);
ok(m4.espaco >= 8, `a primeira alternativa não encosta no enunciado (${m4.espaco} px)`);
ok((await page.locator('.dica-teclado').textContent()).includes('A, B, C ou D.'), 'questão comum: o aviso do teclado fala em A a D');
await foto('quatro');
await page.keyboard.press('e');
await page.waitForTimeout(200);
ok(await page.locator('#proxima').count() === 0, 'questão comum: a tecla E não faz nada');

// ---- 5 alternativas
await comecar(cinco);
const m5 = await medidas();
ok(m5.letras === 'ABCDE' && m5.visiveis === 'ABCDE', 'olimpíada: 5 alternativas, de A a E');
ok(m5.altura >= 48 && m5.altura < 60, `olimpíada: opções mais baixas, ainda fáceis de tocar (${m5.altura} px)`);
ok((await page.locator('.dica-teclado').textContent()).includes('A, B, C, D ou E.'), 'olimpíada: o aviso do teclado fala em A a E');
await foto('cinco');
await page.click('#usar-dica'); await page.waitForTimeout(200);
const riscadas = await page.$$eval('.alternativa--riscada', (l) => l.map((x) => x.dataset.valor));
ok(riscadas.length === 2 && !riscadas.includes('E'), `dica: risca 2 erradas e sobram 3 (${riscadas.join(' e ')})`);
await foto('cinco-dica');
await page.keyboard.press('e');
await page.waitForSelector('#proxima');
ok(await page.locator('.alternativa--correta[data-valor="E"]').count() === 1 && await page.locator('.feedback--acerto').count() === 1, 'tecla E responde a quinta e acerta');
const gravada = async () => (await P.ler('respostas')).filter((r) => r.questao_id === 'cinco_b').at(-1);
ok((await gravada())?.resposta === 'E' && (await gravada()).correta === true, 'a letra E fica gravada na resposta');

// ---- Errar: correção, caderno de erros com a alternativa E
await comecar(cinco);
await page.click('.alternativa[data-valor="A"]'); await page.click('#ver-resposta'); await page.waitForSelector('#proxima');
ok(/fez 3 × 8/.test(await page.locator('.feedback--erro').textContent()) && await page.locator('.alternativa--errada[data-valor="A"]').count() === 1, 'errar mostra o motivo da letra escolhida');
await foto('cinco-correcao');
await P.abrir('#/caderno');
ok((await page.locator('#conteudo').textContent()).includes('E) 36'), 'caderno de erros: mostra "E) 36" como a certa');

// ---- Telas: celular mínimo, pequeno, deitado, tablet e computador
for (const [nome, width, height] of [['minimo', 280, 653], ['pequeno', 320, 568], ['deitado', 740, 360], ['tablet', 768, 1024], ['computador', 1280, 800]]) {
  await page.setViewportSize({ width, height });
  await comecar(cinco);
  const m = await medidas();
  ok(m.letras === 'ABCDE' && !m.vaza && m.altura >= 44, `${nome}: as 5 cabem na largura e dão para tocar (${m.altura} px)`);
  await foto(nome);
}
await page.emulateMedia({ colorScheme: 'dark' }); await page.setViewportSize({ width: 390, height: 800 });
await comecar(cinco); await foto('cinco-escuro');

ok(P.erros.length === 0, `sem erros no console${P.erros.length ? `: ${P.erros[0]}` : ''}`);
await browser.close();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
