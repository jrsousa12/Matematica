// Comando receber-olimpiada.mjs numa cópia do repositório: recebe zip e json, acusa cada defeito, ficha com o antes e
// depois, e aprovação. O lote do teste é feito aqui (lote 5), sem depender do que o Gemini já mandou.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { novaCaixa } from './caixa.mjs';

const caixa = novaCaixa();
after(() => caixa.fechar());
const CMD = 'ferramentas/receber-olimpiada.mjs', OLITEF = 'conteudo-2027/olimpiadas/olitef.json';
const RASCUNHO = 'conteudo-2027/rascunho/olitef-lote-5.json', FICHA = 'materiais/lotes/olitef-lote-5.md';
const PEDIDO = 'materiais/pedidos-gemini/olitef-lote-5.md';
const questao = (n, extra = {}) => ({
  id: `olitef_q${n}`, prova: 'olitef', tema: 'riscos', parte: 'basica', caderno: 3, dificuldade: 'facil', tipo: 'multipla_escolha',
  enunciado: `Caso ${n}: qual atitude protege uma senha bancária?`,
  alternativas: ['Contar ao vizinho', 'Guardar só para si', 'Escrever no cartão', 'Mandar por mensagem', 'Usar 123456'], correta: 'B',
  explicacao_alternativas: { A: 'O vizinho não pode saber a senha.', C: 'Quem pega o cartão leva a senha.', D: 'Mensagem pode ser lida por outros.', E: 'Sequência fácil é a primeira tentada.' },
  explicacao_acerto: 'Certo: senha não se divide.', explicacao_erro: 'Pense em quem pode ver a senha.',
  resolucao: [{ texto: 'Senha é pessoal.' }, { texto: 'Só o dono deve saber.' }], ...extra
});
const lote = [questao(901), questao(902)];
const tabela = lote.map((q) => `| \`${q.id}\` | senha | basica | facil | B | não |`).join('\n');
const preparar = () => { caixa.escrever(PEDIDO, `# pedido\n\n${tabela}\n`); for (const f of [RASCUNHO, RASCUNHO.replace('.json', '.recebido.json'), FICHA]) caixa.apagar(f); };
const receber = (l, nome = 'resposta.json') => { preparar(); caixa.escrever(nome, l); return caixa.rodar([CMD, nome, '--lote', '5']); };

test('uso errado, pedido que falta, sem rascunho e arquivo ruim', () => {
  preparar();
  assert.match(caixa.rodar([CMD, '--lote', '9']).saida, /Uso:/);
  assert.match(caixa.rodar([CMD]).saida, /Uso:/);
  assert.match(caixa.rodar([CMD, '--lote', '5']).saida, /Não há rascunho/);
  caixa.apagar(PEDIDO);
  assert.match(caixa.rodar([CMD, '--lote', '5']).saida, /Não há pedido/);
  assert.match(receber('isto não é json').saida, /ERRO/);
  assert.match(receber({ a: 1 }).saida, /lista de questões/);
});

test('recebe um zip, grava rascunho e ficha, e não recebe duas vezes', () => {
  preparar();
  caixa.escrever('pasta-zip/lote.json', lote);
  execFileSync('zip', ['-q', '../resposta.zip', 'lote.json'], { cwd: join(caixa.pasta, 'pasta-zip') });
  const r = caixa.rodar([CMD, 'resposta.zip', '--lote', '5']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /2 sem defeito, 0 com defeito, 2 sem conta/);
  assert.match(caixa.ler(FICHA), /Situação: rascunho[\s\S]*### olitef_q901 · fácil/);
  assert.equal(caixa.lerJson(RASCUNHO).length, 2);
  assert.match(caixa.rodar([CMD, 'resposta.zip', '--lote', '5']).saida, /Já existe o rascunho/);
  caixa.escrever('pasta-zip/outro.json', '[]');
  execFileSync('zip', ['-q', '../dois.zip', 'lote.json', 'outro.json'], { cwd: join(caixa.pasta, 'pasta-zip') });
  preparar();
  assert.match(caixa.rodar([CMD, 'dois.zip', '--lote', '5']).saida, /um arquivo \.json \(tem 2\)/);
});

test('cada defeito é acusado', () => {
  const ja = caixa.lerJson(OLITEF)[0];
  const r = receber([
    questao(901, { parte: 'fixa', dificuldade: 'media', correta: 'A', figura: { molde: 'nada', dados: {} }, tema: 'consumo', caderno: 1 }),
    questao(901), questao(777), { ...structuredClone(ja), id: ja.id },
    questao(778, { enunciado: questao(777).enunciado, alternativas: ['a', 'Uma alternativa certa comprida demais mesmo', 'c', 'd', 'e'] })
  ]);
  assert.equal(r.status, 1);
  for (const e of [/AVISO falta olitef_q902/, /"parte" é "fixa"/, /"dificuldade" é "media"/, /"correta" é "A"/, /não quer figura/, /"tema" precisa ser "riscos"/, /"caderno" precisa ser 3/,
    /figura: /, /ID repetido no lote/, /ID fora do pedido/, /ID já existe/, /mesmo enunciado de olitef_q777/, /certa bem mais longa/]) assert.match(r.saida, e);
  assert.match(caixa.ler(FICHA), /## A corrigir[\s\S]*não dá para desenhar/);
  assert.doesNotMatch(caixa.ler(FICHA), /O que foi ajustado/);
  preparar(); caixa.trocar(PEDIDO, '| B | não |', '| B | sim |');
  caixa.escrever('r.json', lote);
  assert.match(caixa.rodar([CMD, 'r.json', '--lote', '5']).saida, /o pedido quer figura/);
});

test('correção à mão vira antes e depois; aprovar exige conta e aceita --menos', () => {
  assert.equal(receber(lote).status, 0);
  const l = caixa.lerJson(RASCUNHO);
  l[0].explicacao_alternativas.A = 'Outra pessoa não pode saber.'; l[0].alternativas[0] = 'Contar a um amigo';
  caixa.escrever(RASCUNHO, l);
  assert.equal(caixa.rodar([CMD, '--lote', '5']).status, 0);
  assert.match(caixa.ler(FICHA), /\| olitef_q901 alternativa A \| Contar ao vizinho \| Contar a um amigo \|[\s\S]*motivo A/);
  const antes = caixa.lerJson(OLITEF).length;
  const sem = caixa.rodar([CMD, '--lote', '5', '--aprovar']);
  assert.match(sem.saida, /Nada foi gravado: olitef_q901, olitef_q902 \(há questão sem conta/);
  assert.equal(caixa.lerJson(OLITEF).length, antes);
  assert.match(caixa.rodar([CMD, '--lote', '5', '--aprovar', '--menos', 'olitef_q901,olitef_q902']).saida, /não sobrou questão/);
  caixa.trocar('ferramentas/calculo/olimpiadas-lotes.mjs', "export const CONCEITO_LOTES = ['q53',", "export const CONCEITO_LOTES = ['q901', 'q53',");
  const ok = caixa.rodar([CMD, '--lote', '5', '--aprovar', '--menos', 'olitef_q902']);
  assert.equal(ok.status, 0, ok.saida);
  assert.equal(caixa.lerJson(OLITEF).length, antes + 1);
  assert.ok(!caixa.existe(RASCUNHO));
  assert.match(caixa.ler(FICHA), /aprovado e no conteúdo/);
});
