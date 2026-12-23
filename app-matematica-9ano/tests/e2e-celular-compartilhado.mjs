// Ponta a ponta do celular compartilhado: um aluno só não vê nada; "Adicionar outro aluno", senhas, "Quem vai estudar?",
// "Trocar de aluno", progresso, ajustes e exportação separados, modo avião, aparelho cheio e falhas ao guardar.
// Uso: servidor na porta 8080 e  node tests/e2e-celular-compartilhado.mjs [--fotos]
import { readFileSync, mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos') ? new URL('../../ferramentas/saida/fotos-celular-compartilhado/', import.meta.url).pathname : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15', FOTOS ? { deviceScaleFactor: 2 } : {});
let { page } = P;

const foto = async (nome) => { if (FOTOS) await page.screenshot({ path: `${FOTOS}${nome}.png` }); };
const texto = (s) => page.locator(s).innerText();
const espera = (s) => page.waitForSelector(s);
const registro = (banco, loja) => page.evaluate(([b, l]) => new Promise((res) => {
  const q = indexedDB.open(b);
  q.onsuccess = () => { const g = q.result.transaction(l).objectStore(l).get('aluno'); g.onsuccess = () => { q.result.close(); res(g.result); }; };
}), [banco, loja]);
const digitar = async (senha) => { for (const n of senha) await page.click(`[data-senha="${n}"]`); };
const titulo = (t) => page.waitForFunction((x) => document.querySelector('#conteudo h1')?.textContent === x, t);
const repetir = () => page.waitForFunction(() => /de novo$/.test(document.querySelector('#senha-texto')?.textContent));
const perfil = async () => { await page.evaluate(() => { location.hash = '#/perfil'; }); await espera('#cartao-alunos'); };
const exportar = async () => {
  await perfil();
  await page.click('#exportar');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('[data-acao=baixar]')]);
  const arquivo = { nome: d.suggestedFilename(), texto: readFileSync(await d.path(), 'utf8') };
  await page.click('.modal [data-acao=fechar]');
  return arquivo;
};
const entrar = async (n, nome, senha) => { await page.click(`[data-aluno="${n}"]`); await titulo(`Senha de ${nome}`); await digitar(senha); };
const trocar = async () => { await perfil(); await page.click('#trocar-aluno'); await titulo('Quem vai estudar?'); };
const quebrarLista = (sim) => page.evaluate((s) => {
  const original = window.gravarDeVerdade ||= Storage.prototype.setItem;
  Storage.prototype.setItem = s ? function falha(k, v) { if (k === 'mat9_alunos') throw new Error('sem espaço'); original.call(this, k, v); } : original;
}, sim);

// Um aluno só: nada muda.
await P.abrir();
await P.cadastrar('Ana Primeira');
await P.gravar('progresso', [{ ...(await registro('app_matematica_9ano', 'progresso')), xp_total: 120, streak_atual: 6, streak_recorde: 6, ultima_missao_data: '2027-02-14' }]);
await page.evaluate(() => localStorage.setItem('mat9_tema', 'escuro'));
await P.abrir();
await espera('.trilha-topo');
ok(await page.locator('.escolher').count() === 0, 'com um aluno só, o app não pergunta quem vai estudar');
await perfil();
ok(await page.locator('#trocar-aluno').count() === 0, 'com um aluno só, sem "Trocar de aluno"');
if (FOTOS) { await page.locator('#cartao-alunos').scrollIntoViewIfNeeded(); await foto('1-perfil-um-aluno'); }

// Adicionar o segundo.
await page.click('a[href="#/adicionar-aluno"]');
await page.click('#form-aluno [data-acao=voltar]');
await espera('#cartao-alunos');
await page.click('a[href="#/adicionar-aluno"]');
await page.fill('#nome-aluno', 'Bi'); await page.click('#form-aluno [type=submit]');
ok(/3 letras/.test(await texto('#erro-aluno')), 'nome curto é recusado');
await page.fill('#nome-aluno', 'ana  PRIMEIRA'); await page.click('#form-aluno [type=submit]');
ok(/Já existe/.test(await texto('#erro-aluno')), 'nome repetido é recusado');
await page.fill('#nome-aluno', 'Bia Segunda'); await foto('2-adicionar');
await page.click('#form-aluno [type=submit]');
await titulo('Primeiro, a senha de Ana');
await page.click('[data-acao=voltar]');
ok(await page.inputValue('#nome-aluno') === 'Bia Segunda', 'voltar guarda o nome digitado');
await page.click('#form-aluno [type=submit]');
await titulo('Primeiro, a senha de Ana');
await page.keyboard.type('12'); await page.keyboard.press('Backspace');
ok(await page.locator('.senha__pontos .on').count() === 1, 'teclado do computador digita e apaga');
await digitar('111'); await repetir();
await digitar('9999');
await page.waitForFunction(() => /Não ficou igual/.test(document.querySelector('#senha-erro').textContent));
ok(await page.locator('.senha__pontos .on').count() === 0, 'repetição diferente: avisa e limpa');
await page.click('[data-acao=voltar]');
await page.waitForFunction(() => /Escolha/.test(document.querySelector('#senha-texto').textContent));
await digitar('1111'); await repetir(); await digitar('1111');
await titulo('Senha de Bia'); await foto('3-senha-nova');
ok(await page.evaluate(() => localStorage.getItem('mat9_alunos')) === null, 'nada é gravado antes do fim');
await digitar('2222'); await repetir();
await quebrarLista(true); await digitar('2222');
await page.waitForFunction(() => /Não foi possível/.test(document.querySelector('#senha-erro').textContent));
ok(await page.evaluate(() => localStorage.getItem('mat9_aluno_ativo')) === null, 'sem espaço: avisa e a Ana continua no app');
await quebrarLista(false); await digitar('2222');

// O segundo começa do zero, no banco dele.
await espera('#continuar:visible');
ok(await page.inputValue('#nome') === 'Bia Segunda', 'cadastro já vem com o nome');
ok(await page.evaluate(() => document.querySelector('link[data-escuro]').media) !== 'all', 'não herda o tema escuro da Ana');
await foto('4-cadastro-bia');
await page.click('#trocar-aluno'); await titulo('Quem vai estudar?');
ok(/sequência de 6 dias/.test(await texto('[data-aluno="1"]')) && /ainda não começou/.test(await texto('[data-aluno="2"]')), 'a lista mostra a sequência de cada um');
await entrar(2, 'Bia', '2222');
await espera('#continuar:visible');
await P.cadastrar('Bia Segunda Lima');
const ana = await registro('app_matematica_9ano', 'perfil');
const bia = await registro('app_matematica_9ano_a2', 'perfil');
ok(ana.nome === 'Ana Primeira' && bia.nome === 'Bia Segunda Lima' && ana.ra !== bia.ra, 'cada um no seu banco, com o seu código');
ok((await registro('app_matematica_9ano_a2', 'progresso')).xp_total === 0, 'Bia começa com 0 XP');
const arquivoBia = await exportar();
ok(arquivoBia.texto.includes(bia.ra) && !arquivoBia.texto.includes(ana.ra) && !arquivoBia.texto.includes('Ana Primeira'), 'exportação da Bia só tem a Bia');
if (FOTOS) { await page.locator('.modal').waitFor({ state: 'detached' }); await espera('#cartao-alunos'); await page.waitForTimeout(500); await page.locator('#cartao-alunos').scrollIntoViewIfNeeded(); await foto('5-perfil-dois-alunos'); }

// Trocar, senha errada e senha certa.
await trocar();
ok(/Bia Segunda Lima/.test(await texto('[data-aluno="2"]')), 'a lista acompanha o nome do cadastro');
await foto('6-quem-vai-estudar');
await page.click('[data-aluno="1"]'); await titulo('Senha de Ana');
await page.click('[data-acao=voltar]'); await titulo('Quem vai estudar?');
await entrar(1, 'Ana', '2222');
await page.waitForFunction(() => /Senha errada/.test(document.querySelector('#senha-erro').textContent));
await foto('7-senha-errada');
ok(await page.evaluate(() => localStorage.getItem('mat9_aluno_ativo')) === '2', 'a senha da Bia não abre a Ana');
await digitar('1111'); await espera('.trilha-topo');
const arquivoAna = await exportar();
ok(arquivoAna.texto.includes(ana.ra) && !arquivoAna.texto.includes(bia.ra), 'exportação da Ana só tem a Ana');
ok((JSON.parse(arquivoAna.texto).progresso)?.xp_total === 120, 'Ana volta com o progresso dela');
ok(arquivoAna.nome !== arquivoBia.nome, 'arquivos com nomes diferentes');
ok(await page.evaluate(() => document.querySelector('link[data-escuro]').media) === 'all', 'e com o tema dela');
await P.abrir(); await espera('.trilha-topo');
ok(await page.locator('.escolher').count() === 0, 'recarregar não pergunta de novo');

// Fechar e abrir o app, em modo avião: pergunta de novo, e o mesmo aluno entra sem recarregar.
await page.evaluate(() => navigator.serviceWorker.ready);
const anterior = page;
page = await P.ctx.newPage();
page.on('pageerror', (e) => P.erros.push(e.message));
await anterior.close();
await page.clock.setFixedTime(new Date('2027-02-15T10:00:00-03:00'));
await page.goto('http://localhost:8080/index.html'); await titulo('Quem vai estudar?');
await P.ctx.setOffline(true);
await entrar(1, 'Ana', '1111'); await espera('.trilha-topo');
ok(true, 'ao abrir de novo, pergunta quem vai estudar');
await trocar(); await entrar(2, 'Bia', '2222'); await espera('.trilha-topo');
await perfil();
ok(/Bia Segunda Lima/.test(await texto('#conteudo h1')), 'troca de aluno sem internet');

// Terceiro aluno pela tela de escolha, também sem internet, e aparelho cheio.
await trocar();
await page.click('[data-acao=adicionar]'); await page.click('[data-acao=voltar]'); await titulo('Quem vai estudar?');
await page.click('[data-acao=adicionar]');
await page.fill('#nome-aluno', 'Caio Terceiro'); await page.click('#form-aluno [type=submit]');
await titulo('Senha de Caio');
await digitar('3333'); await repetir(); await digitar('3333');
await espera('#continuar:visible');
ok(await page.inputValue('#nome') === 'Caio Terceiro', 'terceiro aluno entra sem pedir a senha dos outros e sem internet');
await P.ctx.setOffline(false);
await page.evaluate(() => {
  const l = JSON.parse(localStorage.getItem('mat9_alunos'));
  localStorage.setItem('mat9_alunos', JSON.stringify([...l, { n: 4, nome: 'Duda Quarta', sal: null, senha: null }]));
});
await page.click('#trocar-aluno'); await titulo('Quem vai estudar?');
ok(await page.locator('[data-aluno]').count() === 4 && await page.locator('[data-acao=adicionar]').count() === 0, 'com 4 alunos, sem "Adicionar"');
await foto('8-quatro-alunos');

// Senha apagada (código do professor, parte C3): o aluno escolhe outra.
await page.click('[data-aluno="4"]'); await titulo('Senha de Duda');
ok(/Escolha 4 números/.test(await texto('#senha-texto')), 'sem senha guardada, pede uma nova');
await digitar('4444'); await repetir();
await quebrarLista(true); await digitar('4444');
await page.waitForFunction(() => /Não foi possível/.test(document.querySelector('#senha-erro').textContent));
await quebrarLista(false); await digitar('4444');
await espera('#continuar:visible');
await page.click('#trocar-aluno'); await titulo('Quem vai estudar?');
await entrar(1, 'Ana', '1111'); await espera('.trilha-topo');
await page.evaluate(() => { location.hash = '#/adicionar-aluno'; }); await titulo('Celular cheio');
await page.click('[data-acao=voltar]'); await espera('#cartao-alunos');
ok(await page.locator('a[href="#/adicionar-aluno"]').count() === 0, 'aparelho cheio: aviso, e o Perfil sem "Adicionar"');
const erros = P.erros.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to fetch/.test(e));
ok(erros.length === 0, 'sem erros no console: ' + erros.join(' | '));

await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
