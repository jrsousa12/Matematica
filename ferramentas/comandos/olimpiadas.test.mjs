// Comando olimpiadas.mjs (B3 e C1) numa cópia do repositório: ficha, cada defeito plantado, publicação só no app.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

const caixa = novaCaixa();
after(() => caixa.fechar());
const CMD = 'ferramentas/olimpiadas.mjs', ARQ = (p) => `conteudo-2027/olimpiadas/${p}.json`;
const original = { obmep: caixa.lerJson(ARQ('obmep')), olitef: caixa.lerJson(ARQ('olitef')) };
// Muda uma cópia de uma prova, roda e devolve a saída; depois põe tudo de volta.
function comDefeito(prova, mexer, comando = [CMD]) {
  const l = structuredClone(original[prova]);
  caixa.escrever(ARQ(prova), mexer(l) ?? l);
  const r = caixa.rodar(comando);
  caixa.escrever(ARQ(prova), original[prova]);
  return r;
}

test('confere tudo e grava as duas fichas; pede uma só; prova que não existe mostra o uso', () => {
  const r = caixa.rodar([CMD]);
  assert.equal(r.status, 0, r.saida);
  assert.match(caixa.ler('materiais/lotes/olimpiada-obmep.md'), /### obmep_q04 · difícil · simulado 1[\s\S]*Figura: [\s\S]*\*\*\(certa\)\*\*[\s\S]*Passo 1:/);
  assert.match(caixa.ler('materiais/lotes/olimpiada-obmep.md'), /### obmep_q41 · fácil · só treino/);
  assert.match(caixa.ler('materiais/lotes/olimpiada-olitef.md'), /Resposta de conceito/);
  assert.doesNotMatch(caixa.rodar([CMD, 'obmep']).saida, /OLITEF/);
  assert.match(caixa.rodar([CMD, 'enem']).saida, /Uso:/);
});

test('defeitos plantados numa questão: FALHA em cada um', () => {
  const r = comDefeito('obmep', (l) => {
    Object.assign(l[0], { id: 'x1', tema: 'x', parte: 'x', caderno: 4, dificuldade: 'x', dica: 'x', explicacao_acerto: ' ', enunciado: 'um '.repeat(71) });
    delete l[1].resolucao; l[2].tipo = 'numerica'; l[3].figura = { molde: 'nada', dados: {} }; l[4].id = l[5].id;
    l[6].alternativas.pop(); l[7].enunciado = '<img src=x>'; l[8].prova = 'enem';
  });
  assert.equal(r.status, 1);
  for (const e of [/"id" precisa/, /tema "x"/, /"parte" "x"/, /"caderno"/, /"dificuldade"/, /não existem: dica/, /sem "explicacao_acerto"/, /71 palavras/, /sem "resolucao"/, /precisa ser multipla_escolha/,
    /figura: /, /ID repetido/, /5 alternativas/, /imagem ou link/, /"prova" precisa/]) assert.match(r.saida, e);
});

test('gabarito trocado, conta que falta e conta que não fecha', () => {
  const trocar = (q) => { const outra = q.correta === 'A' ? 'B' : 'A', m = q.explicacao_alternativas; m[q.correta] = m[outra]; delete m[outra]; q.correta = outra; delete q.resolucao; q.resolucao = [{ texto: 'Veja todas: 24, 9, 12, 14 e 8.' }, { texto: 'Fim.' }]; };
  assert.match(comDefeito('obmep', (l) => trocar(l[0])).saida, /obmep_q01: a conta dá 24, que está em C; o gabarito é/);
  assert.match(comDefeito('obmep', (l) => { l[0].id = 'obmep_q99'; }).saida, /obmep_q99: sem conta/);
  assert.match(comDefeito('obmep', (l) => { l[16].alternativas[l[16].correta === 'A' ? 1 : 0] = '144'; }).saida, /obmep_q17: a conta falhou: 2 respostas possíveis/);
  assert.match(comDefeito('obmep', (l) => { const q = l[0]; q.alternativas['ABCDE'.indexOf(q.correta)] = '25'; q.resolucao = [{ texto: 'Dá 25.' }, { texto: 'Fim.' }]; }).saida, /nenhuma alternativa/);
});

test('montagem do simulado: falta questão, dificuldade, tema, letra e pontos', () => {
  assert.match(comDefeito('obmep', (l) => l.slice(1)).saida, /obmep, simulado 1: 19 questões/);
  const r = comDefeito('olitef', (l) => { l[0].dificuldade = 'dificil'; l[0].tema = 'consumo'; }).saida;
  assert.match(r, /simulado 1: basica: 4\/3\/3/);
  assert.match(r, /tema orcamento: 3/);
  assert.match(r, /vale 76 pontos/);
  assert.match(comDefeito('obmep', (l) => {
    for (const q of l.filter((x) => x.caderno === 2 && x.correta === 'B')) { // B vira A, junto com o motivo e o texto
      const [a, b, ...resto] = q.alternativas; q.alternativas = [b, a, ...resto]; q.correta = 'A';
      const { A, ...outros } = q.explicacao_alternativas; q.explicacao_alternativas = { B: A, ...outros };
    }
  }).saida, /simulado 2: letra A é a certa em 8[\s\S]*letra B é a certa em 0/);
});

test('publicar leva todas para o app e o painel, e para em defeito', () => {
  assert.equal(caixa.rodar(['ferramentas/publicar-conteudo.mjs']).status, 0);
  assert.equal(caixa.lerJson('app-matematica-9ano/js/data/2027/olimpiadas.json').length, original.obmep.length + original.olitef.length);
  // o painel também: "Ver questão" de um aviso de erro numa questão de olimpíada
  assert.equal(caixa.lerJson('painel-professor-9ano/js/data/2027/olimpiadas.json').length, original.obmep.length + original.olitef.length);
  assert.match(comDefeito('olitef', (l) => { l[0].caderno = 9; }, ['ferramentas/publicar-conteudo.mjs']).saida, /FALHA\s+olitef_q01/);
});
