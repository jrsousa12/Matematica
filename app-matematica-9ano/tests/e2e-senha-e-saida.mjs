// Ponta a ponta do celular compartilhado, parte C3: "Esqueci a senha" (código A-XXXX do professor) e "Sair deste celular".
// Uso: servidor na porta 8080 e  node tests/e2e-senha-e-saida.mjs [--fotos]
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { criarCodigoSenha } from '../js/motor/senha-esquecida.js';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos') ? new URL('../../ferramentas/saida/fotos-senha-e-saida/', import.meta.url).pathname : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15', FOTOS ? { deviceScaleFactor: 2 } : {});
const { page } = P;

const foto = async (nome) => { if (!FOTOS) return; for (const t of ['light', 'dark']) { await page.emulateMedia({ colorScheme: t }); await page.waitForTimeout(300); await page.screenshot({ path: `${FOTOS}${nome}-${t}.png` }); } await page.emulateMedia({ colorScheme: 'light' }); };
const texto = (s) => page.locator(s).innerText();
const titulo = (t) => page.waitForFunction((x) => document.querySelector('#conteudo h1')?.textContent === x, t);
const erroTem = (s, re) => page.waitForFunction(([q, r]) => new RegExp(r).test(document.querySelector(q)?.textContent), [s, re]);
const digitar = async (senha) => { for (const n of senha) await page.click(`[data-senha="${n}"]`); };
const criar = async (senha) => {
  await erroTem('#senha-texto', 'Escolha'); await digitar(senha); await erroTem('#senha-texto', 'de novo$'); await digitar(senha);
};
const rota = (h) => page.evaluate((x) => { location.hash = `#/${x}`; }, h);
const trocar = async () => { await rota('perfil'); await page.click('#trocar-aluno'); await titulo('Quem vai estudar?'); };
const abrirSenha = async (n, nome) => { await page.click(`[data-aluno="${n}"]`); await titulo(`Senha de ${nome}`); };
const entrar = async (n, nome, senha) => { await abrirSenha(n, nome); await digitar(senha); await page.waitForSelector('.trilha-topo'); };
const esqueci = async (n, nome) => { await abrirSenha(n, nome); await page.click('[data-acao=esqueci]'); };
const tentarCodigo = async (c) => { await page.fill('#codigo-senha', c); await page.click('#form-esqueci [type=submit]'); };
const adicionar = async (nome, senha, primeiraSenha) => {
  await rota('perfil'); await page.click('a[href="#/adicionar-aluno"]');
  await page.fill('#nome-aluno', nome); await page.click('#form-aluno [type=submit]');
  if (primeiraSenha) { await titulo('Primeiro, a senha de Ana'); await criar(primeiraSenha); }
  await titulo(`Senha de ${nome.split(' ')[0]}`); await criar(senha);
  await page.waitForSelector('#continuar:visible');
};
const bancos = () => page.evaluate(async () => (await indexedDB.databases()).map((b) => b.name).sort());
const lista = () => page.evaluate(() => JSON.parse(localStorage.getItem('mat9_alunos')).map((a) => a.n));
const guardado = (k) => page.evaluate((c) => localStorage.getItem(c), k);
const registro = (banco, loja) => page.evaluate(([b, l]) => new Promise((res) => {
  const q = indexedDB.open(b);
  q.onsuccess = () => { const g = q.result.transaction(l).objectStore(l).get('aluno'); g.onsuccess = () => { q.result.close(); res(g.result); }; };
}), [banco, loja]);

// Três alunos: Ana e Bia com cadastro; Caio ainda sem.
await P.abrir(); await P.cadastrar('Ana Primeira');
await rota('sair-do-celular'); await page.waitForSelector('#cartao-alunos');
ok(await page.locator('.perfil-sair').count() === 0, 'com um aluno só, não há "Sair deste celular"');
await P.gravar('progresso', [{ ...(await registro('app_matematica_9ano', 'progresso')), xp_total: 120 }]);
await page.evaluate(() => localStorage.setItem('mat9_tema', 'claro'));
await adicionar('Bia Segunda', '2222', '1111'); await P.cadastrar('Bia Segunda');
await page.evaluate(() => localStorage.setItem('mat9_tema_a2', 'claro'));
await adicionar('Caio Terceiro', '3333');
const ana = await registro('app_matematica_9ano', 'perfil');
const bia = await registro('app_matematica_9ano_a2', 'perfil');
await page.click('#trocar-aluno'); await titulo('Quem vai estudar?');

// Ao abrir, o app baixa as imagens em segundo plano. Cortar a internet no meio disso aparece como erro no console,
// sem ser defeito (o download continua na próxima abertura). Só essas falhas são perdoadas, pelo endereço.
let imagensCortadas = 0;
let outrasCortadas = 0;
page.on('requestfailed', (r) => { if (/\/imagens\/2027\/.+\.svg/.test(r.url())) imagensCortadas += 1; else outrasCortadas += 1; });

// Esqueci a senha, em modo avião.
await page.evaluate(() => navigator.serviceWorker.ready);
await P.ctx.setOffline(true);
await esqueci(1, 'Ana'); await titulo('Esqueci a senha');
ok(await texto('#codigo-aluno') === ana.ra, 'mostra o código do aluno, mesmo com outro aluno ativo');
await foto('1-esqueci');
await page.click('[data-acao=voltar]'); await titulo('Senha de Ana');
await page.click('[data-acao=esqueci]'); await titulo('Esqueci a senha');
await tentarCodigo('A-22'); await erroTem('#erro-esqueci', 'não confere');
let s = 0; while (criarCodigoSenha(ana.ra, s) === criarCodigoSenha(bia.ra, s)) s += 1; // sorteio em que os dois códigos diferem
await tentarCodigo(criarCodigoSenha(bia.ra, s));
ok(/não confere/.test(await texto('#erro-esqueci')), 'o código de outro aluno é recusado');
const codigo = criarCodigoSenha(ana.ra, s);
await tentarCodigo(codigo.toLowerCase().replace('-', '')); await titulo('Senha de Ana');
await page.click('[data-acao=voltar]'); await titulo('Esqueci a senha');
ok(await page.evaluate(() => JSON.parse(localStorage.getItem('mat9_alunos'))[0].usados) === undefined, 'desistir no meio não gasta o código');
await tentarCodigo(codigo); await titulo('Senha de Ana'); await criar('5555');
await page.waitForSelector('.trilha-topo');
ok((await registro('app_matematica_9ano', 'progresso')).xp_total === 120, 'senha nova, sem internet, com o mesmo progresso');
await trocar(); await abrirSenha(1, 'Ana'); await digitar('1111'); await erroTem('#senha-erro', 'Senha errada');
ok(true, 'a senha antiga não entra mais');
await page.click('[data-acao=esqueci]'); await titulo('Esqueci a senha'); await tentarCodigo(codigo);
ok(/já foi usado/.test(await texto('#erro-esqueci')), 'o mesmo código não vale duas vezes');
await tentarCodigo(criarCodigoSenha(ana.ra, s + 1)); await criar('1111'); await page.waitForSelector('.trilha-topo');
ok(true, 'um código novo vale');
await P.ctx.setOffline(false);

// Sem cadastro: não há código nem progresso; escolhe outra senha direto. Banco que não abre: avisa e não libera.
await trocar(); await esqueci(3, 'Caio'); await erroTem('#senha-texto', 'Escolha');
ok(await page.locator('#codigo-aluno').count() === 0, 'sem cadastro, cria outra senha direto');
await page.click('[data-acao=voltar]'); await page.waitForSelector('[data-acao=esqueci]');
await page.click('[data-acao=voltar]'); await titulo('Quem vai estudar?');
await page.evaluate(() => { window.existe = Dexie.exists; Dexie.exists = () => Promise.reject(new Error('bloqueado')); });
await esqueci(2, 'Bia'); await titulo('Esqueci a senha');
ok(/Não foi possível ler/.test(await texto('.esqueci')) && await page.locator('#form-esqueci').count() === 0, 'banco que não abre: avisa e não deixa trocar a senha');
await page.evaluate(() => { Dexie.exists = window.existe; });
await page.click('[data-acao=voltar]'); await titulo('Senha de Bia');
await digitar('2222'); await page.waitForSelector('.trilha-topo');

// Sair deste celular.
await rota('perfil'); await page.waitForSelector('.perfil-sair');
if (FOTOS) { await page.waitForTimeout(500); await page.locator('#cartao-alunos').scrollIntoViewIfNeeded(); await foto('2-perfil'); }
await page.click('.perfil-sair'); await titulo('Sair deste celular?');
ok(await page.locator('#nunca-exportou').isVisible(), 'quem nunca exportou vê o alerta');
await foto('3-sair-nunca-exportou');
await page.click('[data-acao=cancelar]'); await page.waitForSelector('#cartao-alunos');
await page.click('.perfil-sair'); await titulo('Sair deste celular?');
await page.click('[data-acao=exportar]');
const [arquivo] = await Promise.all([page.waitForEvent('download'), page.click('[data-acao=baixar]')]);
ok(arquivo.suggestedFilename().includes(bia.ra), 'exporta o arquivo do aluno que vai sair');
await page.click('.modal [data-acao=fechar]'); await page.waitForSelector('#ultima-exportacao');
ok(/15\/02/.test(await texto('#ultima-exportacao')) && await page.locator('#nunca-exportou').count() === 0, 'depois de exportar, mostra a data');
await foto('4-sair-exportado');
await page.click('[data-acao=apagar]'); await titulo('Senha de Bia');
ok(await texto('[data-acao=voltar]') === 'Cancelar' && await page.locator('[data-acao=esqueci]').count() === 0, 'a senha confirma, com "Cancelar"');
await digitar('1111'); await erroTem('#senha-erro', 'Senha errada'); await foto('5-senha-apagar');
await page.click('[data-acao=voltar]'); await titulo('Sair deste celular?');
await page.click('[data-acao=apagar]'); await titulo('Senha de Bia');
await page.evaluate(() => { const d = IDBFactory.prototype.deleteDatabase; window.apagar = d; IDBFactory.prototype.deleteDatabase = () => { throw new Error('bloqueado'); }; });
await digitar('2222'); await erroTem('#senha-erro', 'Não foi possível apagar');
ok((await lista()).join() === '1,2,3' && (await bancos()).includes('app_matematica_9ano_a2'), 'falha ao apagar: a Bia continua na lista e com o banco');
await page.click('[data-acao=voltar]'); await page.waitForSelector('.senha', { state: 'detached' }); // recarrega o app
await page.waitForFunction(() => typeof window.apagar === 'undefined'); await titulo('Sair deste celular?');
await page.click('[data-acao=apagar]'); await titulo('Senha de Bia'); await digitar('2222');
await titulo('Quem vai estudar?');
ok((await lista()).join() === '1,3' && !(await bancos()).includes('app_matematica_9ano_a2') && await guardado('mat9_tema_a2') === null, 'a Bia saiu: sem banco, sem ajustes e fora da lista');
ok(await guardado('mat9_tema') === 'claro' && (await registro('app_matematica_9ano', 'progresso')).xp_total === 120, 'a Ana continua com tudo');

// O lugar vago não guarda nada de quem saiu.
await page.click('[data-acao=adicionar]'); await page.fill('#nome-aluno', 'Davi Novo'); await page.click('#form-aluno [type=submit]');
await titulo('Senha de Davi'); await criar('4444'); await P.cadastrar('Davi Novo');
ok((await lista()).join() === '1,2,3' && (await registro('app_matematica_9ano_a2', 'progresso')).xp_total === 0 && (await registro('app_matematica_9ano_a2', 'perfil')).ra !== bia.ra, 'aluno novo no lugar vago começa do zero');

// Sai o aluno 1 (o do banco de sempre), depois sobra um só: o app abre direto.
await trocar(); await entrar(1, 'Ana', '1111');
await rota('sair-do-celular'); await titulo('Sair deste celular?'); await page.click('[data-acao=apagar]'); await titulo('Senha de Ana'); await digitar('1111');
await titulo('Quem vai estudar?');
ok((await lista()).join() === '2,3' && !(await bancos()).includes('app_matematica_9ano') && await guardado('mat9_tema') === null, 'o primeiro aluno também pode sair');
await abrirSenha(3, 'Caio'); await digitar('3333'); await P.cadastrar('Caio Terceiro');
await rota('sair-do-celular'); await titulo('Sair deste celular?'); await page.click('[data-acao=apagar]'); await titulo('Senha de Caio'); await digitar('3333');
await page.waitForSelector('.trilha-topo');
await page.reload(); await page.waitForSelector('.trilha-topo');
await rota('perfil'); await page.waitForSelector('#cartao-alunos');
ok(/Davi Novo/.test(await texto('#conteudo h1')) && await page.locator('#trocar-aluno, .perfil-sair').count() === 0, 'sobrou um: abre direto nele, sem perguntar');
await adicionar('Eva Outra', '6666');
ok((await lista()).join() === '1,2', 'e dá para adicionar de novo, no primeiro lugar vago');

const soImagem = imagensCortadas > 0 && outrasCortadas === 0;
const erros = P.erros.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to fetch/.test(e) && !(soImagem && /ERR_FAILED/.test(e)));
ok(erros.length === 0, 'sem erros no console: ' + erros.join(' | '));
await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
