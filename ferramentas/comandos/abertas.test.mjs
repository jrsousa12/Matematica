// Comando atividades-abertas.mjs (F10.4) numa cópia do repositório: ficha, defeito plantado, aprovação e publicação.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

const caixa = novaCaixa();
after(() => caixa.fechar());
const CMD = 'ferramentas/atividades-abertas.mjs', RASCUNHO = 'conteudo-2027/rascunho/abertas-t.json';
const BANCO = 'conteudo-2027/abertas.json';
const boa = (hab, n = '01') => ({ id: `${hab}_a${n}`, habilidade: hab, titulo: 'Título curto', enunciado: 'Ana fez 2 + 2 e achou 5. Ela acertou? Explique.',
  esperada: 'Não. O certo é 4.', criterios: ['Achou 4.', 'Explicou.'], contas: ['2 + 2 = 4'] });
const publicado = (onde) => caixa.lerJson(`${onde}/js/data/2027/abertas.json`);
caixa.apagar(BANCO); // começa sem nenhuma atividade aprovada

test('sem arquivo, mostra o uso', () => {
  const r = caixa.rodar([CMD]);
  assert.equal(r.status, 1);
  assert.match(r.saida, /Uso:/);
});

test('confere e grava a ficha, sem mexer no conteúdo; os comandos de lote não leem o rascunho', () => {
  caixa.escrever(RASCUNHO, [{ ...boa('9N2.3'), pronto: 'Mostre a conta.' }, boa('9N1.5')]);
  const r = caixa.rodar([CMD, RASCUNHO]);
  assert.equal(r.status, 0, r.saida);
  assert.match(caixa.ler('materiais/lotes/abertas-t.md'), /## 9N2\.3_a01 · Título curto[\s\S]*\*\*Habilidade:\*\* Porcentagem[\s\S]*O certo é 4[\s\S]*- Achou 4\.[\s\S]*\*\*Comentário pronto:\*\* Mostre a conta\./);
  assert.throws(() => caixa.ler(BANCO));
  assert.equal(caixa.rodar(['ferramentas/gerar-variacoes.mjs', '--listar']).status, 0);
});

test('defeitos plantados: FALHA em cada um, e nada é gravado nem com --aprovar', () => {
  caixa.escrever(RASCUNHO, [{ ...boa('9N2.3'), contas: ['2 + 2 = 5'] }, boa('9N2.3'), { ...boa('9N9.9'), criterios: ['um só'] },
    { ...boa('9N1.5'), id: '9N1.5_q01', titulo: 'x'.repeat(41), enunciado: 'veja <b>isto</b>', esperada: ' ', dica: 'x' }, { ...boa('9N1.7'), criterios: undefined, pronto: 'um '.repeat(11).trim() }]);
  const r = caixa.rodar([CMD, RASCUNHO, '--aprovar']);
  assert.equal(r.status, 1);
  for (const e of [/9N2\.3_a01: a conta "2 \+ 2 = 5" não fecha/, /9N2\.3_a01: ID repetido/, /9N9\.9.*não está na matriz/, /9N9\.9_a01: "criterios" precisa/, /9N1\.7_a01: "criterios" precisa/,
    /"id" precisa ser/, /"titulo" com 41/, /"pronto" com 11/, /"enunciado": só texto simples/, /"esperada" vazio/, /campo\(s\) que não existem: dica/]) assert.match(r.saida, e);
  assert.throws(() => caixa.ler(BANCO));
  caixa.escrever('conteudo-2027/rascunho/outro.json', [boa('9N2.3')]);
  assert.match(caixa.rodar([CMD, 'conteudo-2027/rascunho/outro.json', '--aprovar']).saida, /começar com "abertas-"/);
  caixa.apagar('conteudo-2027/rascunho/outro.json');
});

test('aprovar grava na ordem do ano; publicado, a resposta esperada só vai para o painel', () => {
  caixa.escrever(RASCUNHO, [boa('9N2.3'), boa('9N1.7'), boa('9N1.5', '02'), boa('9N1.5')]);
  const r = caixa.rodar([CMD, RASCUNHO, '--aprovar', '--menos', '9N1.7_a01']);
  assert.equal(r.status, 0, r.saida);
  assert.deepEqual(caixa.lerJson(BANCO).map((a) => a.id), ['9N1.5_a01', '9N1.5_a02', '9N2.3_a01']);
  assert.equal(caixa.rodar(['ferramentas/publicar-conteudo.mjs']).status, 0);
  assert.deepEqual(Object.keys(publicado('app-matematica-9ano')[0]), ['id', 'habilidade', 'titulo', 'enunciado']);
  assert.equal(publicado('painel-professor-9ano')[0].esperada, 'Não. O certo é 4.');
  assert.ok(!('contas' in publicado('painel-professor-9ano')[0]));
});

test('defeito no conteúdo aprovado: publicar para e o conferidor de versões acusa', () => {
  caixa.escrever(BANCO, [{ ...boa('9N2.3'), contas: ['1 + 1 = 3'] }]);
  assert.match(caixa.rodar(['ferramentas/publicar-conteudo.mjs']).saida, /FALHA.*não fecha/);
  assert.match(caixa.rodar(['ferramentas/conferir-versoes.mjs']).saida, /FALHA.*não fecha/);
});
