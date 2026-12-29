// Ponta a ponta da atualização do banco (Testes, etapa T3b): um celular com o banco da versão 1 (app de 2026, por blocos)
// abre o app de hoje sem perder nada: perfil, XP, moedas, respostas, medalhas; e ganha domínio e revisão por habilidade.
// O banco antigo é montado com a definição real da versão 1, lida de js/db/schema.js.
// Regra para o futuro: toda versão nova do banco (db.version(N)) precisa passar neste teste.
// Uso: servidor na porta 8080 e  node tests/e2e-banco-antigo.mjs
import { readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, URL_APP } from './auxiliar-e2e.mjs';

const fonte = readFileSync(new URL('../js/db/schema.js', import.meta.url), 'utf8');
const trecho = fonte.match(/db\.version\(1\)\.stores\((\{[\s\S]*?\})\);/)[1];
const versao1 = new Function(`return (${trecho});`)();
const dexie = readFileSync(new URL('../vendor/dexie.min.js', import.meta.url), 'utf8');

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15');
const { page } = P;

// 1) Monta o banco da versão 1, com um aluno que já usou o app em 2026.
await page.goto(URL_APP + 'manifest.webmanifest');
await page.addScriptTag({ content: dexie });
await page.evaluate(async (stores) => {
  const antigo = new globalThis.Dexie('app_matematica_9ano');
  antigo.version(1).stores(stores);
  await antigo.open();
  await antigo.perfil.put({ key: 'aluno', nome: 'Maria Antiga', ra: 'K7Q2M9', turma_codigo: '9A-2026', criado_em: '2026-03-01T08:00:00-03:00', aceite_termo: true });
  await antigo.progresso.put({ key: 'aluno', xp_total: 340, nivel: 3, moedas: 25, streak_atual: 4, streak_recorde: 9, ultima_missao_data: '2026-11-30' });
  await antigo.sessoes.put({ id: 's1', data: '2026-11-30', tipo: 'missao', bloco_id: 'b01', iniciada_em: '2026-11-30T10:00:00-03:00' });
  await antigo.respostas.bulkPut([
    { id: 'r1', sessao_id: 's1', questao_id: 'b01_q01', bloco_id: 'b01', correta: true, resposta: 'A', tempo_seg: 30, respondida_em: '2026-11-30T10:01:00-03:00' },
    { id: 'r2', sessao_id: 's1', questao_id: 'b01_q02', bloco_id: 'b01', correta: false, resposta: 'C', tempo_seg: 41, respondida_em: '2026-11-30T10:02:00-03:00' },
  ]);
  await antigo.fila_revisao.put({ questao_id: 'b01_q02', bloco_id: 'b01', proxima_revisao: '2026-12-02', tentativas: 0 });
  await antigo.badges.put({ id: 'primeira_missao', ganho_em: '2026-11-30' });
  await antigo.export_log.put({ key: 'aluno', ultima_exportacao: '2026-11-30T18:00:00-03:00', total: 2 });
  antigo.close();
}, versao1);

// 2) Abre o app de hoje no mesmo celular.
await P.abrir('#/home');
await page.waitForTimeout(1500);
ok(await page.locator('#nome').count() === 0, 'não pede cadastro de novo: o aluno antigo continua cadastrado');

const perfil = await P.ler('perfil', 'aluno');
const progresso = await P.ler('progresso', 'aluno');
ok(perfil?.nome === 'Maria Antiga' && perfil.ra === 'K7Q2M9', 'perfil mantido (nome e RA)');
ok(progresso?.xp_total === 340 && progresso.moedas === 25 && progresso.streak_recorde === 9, `XP, moedas e recorde mantidos (${progresso?.xp_total}/${progresso?.moedas}/${progresso?.streak_recorde})`);
ok((await P.ler('respostas')).length === 2, 'as 2 respostas antigas continuam lá');
ok((await P.ler('badges')).some((b) => b.id === 'primeira_missao'), 'medalha mantida');
ok((await P.ler('export_log', 'aluno'))?.total === 2, 'registro de exportação mantido');
ok((await P.ler('habilidades')).length > 0, 'conteúdo 2027 carregado nas tabelas novas');
const dominio = await P.ler('dominio_habilidade');
ok(dominio.some((d) => d.habilidade === '9N1.5'), 'respostas antigas viraram domínio por habilidade (9N1.5)');
ok((await P.ler('revisao_hab')).some((r) => r.item === 'b01_q02' || r.questao_id === 'b01_q02'), 'erro antigo entrou na revisão por habilidade');
ok((await P.ler('config', 'migracao_habilidades'))?.value === true, 'migração feita uma vez só (marca gravada)');

// 3) Abrir de novo não duplica nada.
await P.abrir('#/home');
await page.waitForTimeout(1000);
ok((await P.ler('respostas')).length === 2 && (await P.ler('dominio_habilidade')).length === dominio.length, 'reabrir não duplica respostas nem domínio');

// 4) Celular com o conteúdo de antes de uma correção (mesma content_version, sem a lição da 9N2.1): ao abrir, a lição chega.
// Defeito de 29/12/2026: a tela da habilidade dizia "Lição em breve" para sempre.
await page.evaluate(() => new Promise((res, rej) => {
  const pedido = indexedDB.open('app_matematica_9ano');
  pedido.onerror = rej;
  pedido.onsuccess = () => {
    const banco = pedido.result;
    const t = banco.transaction(['meta', 'licoes_hab'], 'readwrite');
    t.objectStore('meta').delete('marca_conteudo_2027');
    t.objectStore('licoes_hab').delete('9N2.1_l01');
    t.objectStore('licoes_hab').delete('9N2.1_l02');
    t.oncomplete = () => { banco.close(); res(); };
  };
}));
ok(!(await P.ler('licoes_hab')).some((l) => l.habilidade === '9N2.1'), 'preparo: celular sem as lições da 9N2.1');
await P.abrir('#/habilidade/9N2.1');
await page.waitForSelector('.caminho');
ok(await page.locator('a.caminho', { hasText: 'Aprender' }).count() === 1 && await page.locator('a.caminho', { hasText: 'Lembrar' }).count() === 1, 'lição e ficha da 9N2.1 chegam ao abrir o app');
ok(await page.getByText('em breve').count() === 0, 'nada de "em breve" numa habilidade que tem lição');
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));

await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
