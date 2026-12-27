// Ponta a ponta da parte N5 do Firebase: apagar um aluno, apagar a turma, entrar de novo, internet que cai no meio,
// lembrete da cópia e restauração que não traz de volta quem foi apagado. Banco: emulador oficial com as regras de verdade.
// Uso: node tests/e2e-painel-apagar.mjs [--fotos] (porta 8124; precisa de Java)
import { readFileSync } from 'node:fs';
import { subirPainel } from './auxiliar-painel-nuvem.mjs';

const { N, ok, ctx, page, pedidos, comProjeto, lerColecao, texto, espera, linha, rota, abrir, foto, receber, fechar, enviar, gravar, DONO, AGORA,
  mudarEntrada, irGoogle, doBanco, semErros, parou, fim } = await subirPainel({ porta: 8124, emulador: 8188, fotos: 'fotos-painel-apagar' });

const J = '#janela-turma';
const T = 'turmas/9A-2027/alunos';
const antiga = async () => { N.minutos = 61; await mudarEntrada('desde', Date.now() - 61 * 60000); };
const verAluno = async (nome) => { await linha(nome).locator('[data-aluno]').click(); await page.waitForSelector(`${J}[open] .zona`); };
const pedir = async (nome) => { await verAluno(nome); await page.click(`${J} [data-faz=apagar]`); };
const deNovo = async (como) => { N.google = como; await page.click(`${J} [data-faz=entrar]`); await page.waitForURL(/#\/(turma|config)/); await page.waitForSelector(`${J}[open]`); };
const baixar = async (botao) => { const [d] = await Promise.all([page.waitForEvent('download'), page.click(botao)]); return readFileSync(await d.path()); };
const aberta = () => page.locator(J).evaluate((j) => j.open);
const ligarCelular = (n, uid = `cel${n}`) => gravar(DONO, [`vinculos/${uid}`, { turma: '9A-2027', aluno: String(n), convite: 'x', criado_em: AGORA }],
  [`convites/USAD-USAD-USAD-222${n}`, { turma: '9A-2027', aluno: String(n), criado_em: AGORA, expira_em: new Date(Date.now() + 9e8), usado_por: uid, usado_em: AGORA }]);
const convidar = (n) => gravar(DONO, [`convites/ABCD-ABCD-ABCD-222${n}`, { turma: '9A-2027', aluno: String(n), criado_em: AGORA, expira_em: new Date(Date.now() + 9e8), usado_por: null, usado_em: null }]);
const daNuvem = async (n) => (await lerColecao(T)).some((a) => a.id === String(n)) || (await lerColecao(`${T}/${n}/dias`)).length > 0
  || [...await lerColecao('vinculos'), ...await lerColecao('convites')].some((x) => x.turma === '9A-2027' && x.aluno === String(n));

try {
  // ---------- Sem projeto (como está hoje): apaga só deste computador
  await abrir(); await page.fill('#chamada', '1 Ana Lima\n2 Bia Souza\n3 Caio <i>Reis</i>\n4 Davi Melo\n5 Eva Dias'); await page.click('#salvar-lista'); await page.waitForSelector('#mudar-lista');
  await verAluno('Eva'); ok(await page.isDisabled(`${J} [data-faz=apagar]`) && /Nada foi recebido ainda\.$/.test((await texto(`${J} .zona p`)).trim()), 'sem nada para apagar, o botão fica desligado'); await fechar();
  ok(await page.locator('#lembrete-copia').count() === 0, 'sem aluno com dados não há lembrete');
  const porArquivo = (ra, nome) => page.evaluate(async ([r, n]) => { const { db } = await import('./js/db/schema.js'); await db.alunos.put({ ra: r, nome: n, turma_codigo: '9A-2027', origem: 'arquivo', exported_at: '2027-03-01T10:00:00-03:00' }); await db.respostas.put({ ra: r, id: 'r1' }); }, [ra, nome]);
  await porArquivo('700005', 'EVA DIAS'); await abrir(); await espera(/ainda não baixou uma cópia/); await foto('1-lembrete');
  await verAluno('Davi'); ok(/deixe o nome da lista igual/.test(await texto(`${J} .zona`)), 'arquivo com outro nome: a janela explica o que fazer'); await fechar();
  await pedir('Eva'); await espera(/Apagar os dados de Eva/, J); ok(await page.locator(`${J} [name=onde]`).count() === 0 && /sai deste computador/.test(await texto(J)), 'sem nuvem não pergunta de onde apagar');
  await page.click(`${J} [data-faz=sim]`); await espera(/Dados de Eva Dias apagados deste computador/);
  ok((await doBanco('alunos')).length === 0 && (await doBanco('respostas')).length === 0 && pedidos.length === 0, 'apagou daqui sem falar com a internet');
  ok(await page.evaluate(() => document.activeElement.id) === 'recado', 'o foco vai para o aviso');
  await rota('config'); await page.waitForSelector('#resetar'); ok(await page.locator('#apagar-turma').count() === 0, 'sem nuvem, "Apagar a turma" não aparece (basta limpar o computador)');

  // ---------- Com a nuvem
  await ctx.route('**/js/nuvem/config.js', comProjeto); N.conta = 'prof1'; await abrir(); await irGoogle(); await espera(/Recebido hoje/);
  for (const n of [1, 2, 3]) { await ligarCelular(n); await enviar(n, `70000${n}`); } await ligarCelular(1, 'cel1b'); await convidar(4); await gravar(DONO, ['vinculos/fora', { turma: '9B-2027', aluno: '1', convite: 'x', criado_em: AGORA }]);
  for (let i = 0; i < 90; i++) await gravar(DONO, [`${T}/1/dias/2027-0${1 + Math.floor(i / 28)}-${String(1 + i % 28).padStart(2, '0')}`, { schema_version: '2.1', enviado_em: AGORA, sessoes: '[]', respostas: '[]' }]);
  await receber(); await espera(/3 alunos com novidade/); await page.locator('#termo-1').check(); await page.waitForSelector('#termo-1:checked');

  // Cópia pelo lembrete: some
  await page.waitForSelector('#lembrete-copia'); const copia = await baixar('#baixar-copia'); await espera(/Cópia baixada/); ok(await page.locator('#lembrete-copia').count() === 0, 'baixar a cópia tira o lembrete');

  // Janela do aluno e desistir
  await verAluno('Ana'); ok(/Na nuvem: 9\d dias de estudo/.test(await texto(J)) && await page.locator(`${J} .celular`).count() === 2, 'a janela mostra os celulares e os dias'); await foto('2-aluno');
  await page.click(`${J} [data-faz=apagar]`); await espera(/De onde apagar/, J); await foto('3-perguntar'); await fechar(); ok(await daNuvem(1), 'desistir não apaga nada');

  // Entrada antiga: volta à mesma pergunta; cancelar e conta errada avisam
  await antiga(); await pedir('Ana'); await espera(/Confirme que é você/, J); await foto('4-confirmar');
  await deNovo('cancela'); await espera(/A entrada foi cancelada/, J); N.minutos = 61; N.conta = 'intruso'; await deNovo('ok'); await espera(/não está liberada/, J); N.conta = 'prof1';
  await deNovo('ok'); await espera(/Apagar os dados de Ana/, J); ok(await daNuvem(1), 'entrou de novo e voltou à pergunta, sem apagar sozinho');

  // O banco confere de verdade: a entrada velha não apaga progresso, mesmo com o relógio daqui dizendo outra coisa
  await page.click(`${J} [data-fechar]:last-of-type`); await page.waitForFunction(() => !document.querySelector('#janela-turma').open); await abrir(); await espera(/Recebido hoje/);
  N.minutos = 61; await abrir(); await espera(/Recebido hoje/); await pedir('Bia'); await page.click(`${J} [data-faz=sim]`); await espera(/A nuvem recusou[\s\S]*já foi desligado/, J);
  ok((await lerColecao(`${T}/2/dias`)).length > 0 && (await doBanco('alunos')).some((a) => a.ra === '700002'), 'recusado pelas regras: o progresso continua aqui e lá'); N.minutos = 0; await fechar();
  ok(!(await lerColecao('vinculos')).some((v) => v.aluno === '2'), 'mas o celular já ficou desligado, e a janela diz isso');

  // Internet que cai depois de desligar o celular, e tentar de novo
  await abrir(); await espera(/Recebido hoje/); let dias = 0; N.falha = (u, c) => (u.endsWith(':commit') && c.includes('/dias/') && ++dias > 2 ? 'cai' : null);
  await pedir('Ana'); await page.click(`${J} [data-faz=sim]`); await espera(/Não terminou de apagar[\s\S]*já foi desligado/, J); await foto('5-caiu');
  const sobra = (await lerColecao(`${T}/1/dias`)).length; ok(sobra > 0 && (await lerColecao(T)).some((a) => a.id === '1') && (await doBanco('alunos')).some((a) => a.ra === '700001'), 'parou no meio: o aluno continua aparecendo');
  N.falha = () => 'cai'; await page.click(`${J} [data-faz=deNovo]`); await page.click(`${J} [data-faz=sim]`); await espera(/Nada foi apagado do progresso ainda/, J); N.falha = null;
  // Código usado bem na hora: o celular que acabou de ligar também cai
  await convidar(1); let ligou = false;
  N.falha = async (u, c) => { if (!ligou && u.endsWith(':commit') && c.includes('convites/ABCD')) { ligou = true; await ligarCelular(1, 'cel1c'); } return null; };
  await page.click(`${J} [data-faz=deNovo]`); await page.click(`${J} [data-faz=sim]`); await espera(/Dados de Ana Lima apagados da nuvem e deste computador/); N.falha = null; await foto('6-apagado');
  ok(ligou && !(await daNuvem(1)) && !(await doBanco('alunos')).some((a) => a.ra === '700001') && !(await page.isChecked('#termo-1')), 'nada da Ana na nuvem nem aqui, e o termo saiu');
  ok(await daNuvem(3) && (await lerColecao('vinculos')).some((v) => v.id === 'fora'), 'o colega e a outra turma não mudaram');
  await receber(); await espera(/Nenhuma novidade/); ok(!(await doBanco('alunos')).some((a) => a.ra === '700001'), 'receber de novo não traz a Ana');

  // Só da nuvem
  await pedir('Bia'); await page.check(`${J} [value=nuvem]`); await page.click(`${J} [data-faz=sim]`); await espera(/Dados de Bia Souza apagados da nuvem\./);
  ok(!(await daNuvem(2)) && (await doBanco('alunos')).find((a) => a.ra === '700002').origem === 'arquivo' && /Só por arquivo/.test(await linha('Bia').innerText()), 'só da nuvem: a Bia continua no painel, por arquivo');

  // Erro deste computador
  await page.evaluate(async () => { const { db } = await import('./js/db/schema.js'); const f = db.nuvem_dias.where; db.nuvem_dias.where = (...a) => { if (window.falhou) return f.apply(db.nuvem_dias, a); return { equals: () => ({ count: async () => 0, delete: () => { window.falhou = true; return Promise.reject(new Error('ERR_disco_cheio')); } }) }; }; });
  await pedir('Bia'); await page.click(`${J} [data-faz=sim]`); await espera(/Recarregue a página/, J); await fechar();
  // Conta desativada no meio: pede para entrar
  await abrir(); await espera(/Recebido hoje/); await verAluno('Bia'); await mudarEntrada('desde', Date.now() - 13 * 3600000); await page.click(`${J} [data-faz=apagar]`); await espera(/Confirme que é você/, J);
  await deNovo('ok'); await mudarEntrada('desde', Date.now() - 13 * 3600000); await page.click(`${J} [data-faz=sim]`); await espera(/Confirme que é você/, J); ok(true, 'entrada que vence com a pergunta aberta pede para entrar de novo');
  await deNovo('ok'); await fechar();

  // Restaurar a cópia de antes: a Ana não volta
  const subir = (b) => page.setInputFiles('#arquivo-backup', { name: 'c.json', mimeType: 'application/json', buffer: b });
  await rota('config'); await page.waitForSelector('#arquivo-backup', { state: 'attached' }); await subir(copia); await espera(/1 aluno desta turma foi apagado[\s\S]*número 1[\s\S]*Ele não volta/, J); await foto('7-restaurar');
  await Promise.all([page.waitForEvent('load'), page.click(`${J} [data-faz=restaurar]`)]); await page.waitForSelector('#ultima-copia');
  const ras = (await doBanco('alunos')).map((a) => a.ra); ok(!ras.includes('700001') && ras.includes('700002') && ras.includes('700003') && (await doBanco('chamada')).find((a) => a.numero === 1).nome === 'Ana Lima', 'a cópia antiga voltou sem a Ana');
  ok(/Última cópia: hoje/.test(await texto('#ultima-copia')), 'a data da cópia restaurada vale como a última');
  await rota('turma'); await page.waitForSelector('[data-aluno="3"]'); await pedir('Caio'); await page.click(`${J} [data-faz=sim]`); await espera(/Caio <i>Reis<\/i> apagados/); ok(await page.locator('main i').count() === 0, 'nome com código HTML aparece como texto no aviso');
  await rota('config'); await page.waitForSelector('#arquivo-backup', { state: 'attached' }); await subir(Buffer.from(JSON.stringify({ ...JSON.parse(copia), gerado_em: '<img>' }))); await espera(/Restaurar esta cópia\?[\s\S]*3 alunos desta turma foram apagados[\s\S]*números 1, 3 e 5[\s\S]*Eles não voltam/, J); await fechar();
  await baixar('#baixar-backup'); await espera(/Cópia baixada/);

  // ---------- A turma inteira
  for (const n of [1, 2, 3, 4]) { await ligarCelular(n); await enviar(n, `70000${n}`); }
  const antes = (d) => page.evaluate(async (n) => { const { db } = await import('./js/db/schema.js'); if (n === null) await db.config.delete('ultima_copia'); else await db.config.put({ key: 'ultima_copia', value: new Date(Date.now() - n * 86400000).toISOString() }); }, d);
  await antes(null); await antiga(); await page.click('#apagar-turma'); await espera(/Confirme que é você/, J); await deNovo('ok'); await espera(/Apagar a turma 9A-2027\?[\s\S]*ainda não baixou nenhuma cópia/, J); ok(/#\/config/.test(page.url()), 'depois de entrar de novo volta às Configurações, na mesma pergunta');
  await fechar(); await antes(9); await page.click('#apagar-turma'); await espera(/Sua última cópia é de 9 dias atrás/, J); await foto('8-turma');
  await baixar(`${J} [data-faz=copiar]`); await espera(/Cópia baixada hoje/, J); ok(await page.isDisabled(`${J} [data-faz=sim]`), 'sem digitar o código o botão fica desligado');
  await page.fill('#confirmar-turma', '9B-2027'); ok(await page.isDisabled(`${J} [data-faz=sim]`), 'código de outra turma não serve'); await page.fill('#confirmar-turma', ' 9a-2027 ');
  let commits = 0; N.falha = (u, c) => (u.endsWith(':commit') && c.includes('/alunos/') && ++commits > 4 ? 'cai' : null);
  await page.click(`${J} [data-faz=sim]`); await espera(/Parou no meio[\s\S]*de 4 alunos apagados[\s\S]*já foram desligados/, J); await foto('9-parou');
  ok((await lerColecao('vinculos')).every((v) => v.turma === '9B-2027') && (await lerColecao(T)).length > 0 && (await doBanco('chamada')).length === 5, 'parou no meio: celulares desligados, e este computador ainda não foi limpo');
  N.falha = (u) => (u.endsWith(':runQuery') ? new Promise((r) => { setTimeout(() => r(null), 200); }) : null);
  await page.click(`${J} [data-faz=continuar]`); await espera(/Apagando/, J); await page.keyboard.press('Escape'); ok(await aberta(), 'Esc não fecha a janela enquanto apaga');
  await espera(/Turma apagada da nuvem e deste computador/); N.falha = null; await foto('10-turma-apagada');
  const restou = []; for (const n of [1, 2, 3, 4]) if (await daNuvem(n)) restou.push(n);
  ok(!restou.length && (await lerColecao('convites')).length === 0 && (await lerColecao('vinculos')).length === 1, 'nada da turma na nuvem; a outra turma continua');
  ok((await doBanco('alunos')).length + (await doBanco('chamada')).length + (await doBanco('nuvem_dias')).length === 0, 'nada da turma neste computador');

  // Entrada que vence no meio de apagar a turma, e a recusa
  await enviar(1, '700001'); await page.click('#apagar-turma'); await page.fill('#confirmar-turma', '9A-2027'); await mudarEntrada('desde', Date.now() - 13 * 3600000); await page.click(`${J} [data-faz=sim]`); await espera(/Confirme que é você/, J);
  await deNovo('ok'); N.falha = () => ({ status: 403 }); await page.fill('#confirmar-turma', '9A-2027'); await page.click(`${J} [data-faz=sim]`); await espera(/Parou no meio[\s\S]*A nuvem recusou/, J); N.falha = null; await page.click(`${J} [data-faz=continuar]`); await espera(/Turma apagada/);

  await page.setViewportSize({ width: 360, height: 740 }); await page.click('#apagar-turma'); await page.waitForSelector('#confirmar-turma'); ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#janela-turma').scrollWidth <= document.querySelector('#janela-turma').clientWidth), 'cabe no celular'); await foto('11-celular');
  semErros();
} catch (e) { await parou(e, 'e2e-painel-apagar'); }
await fim();
