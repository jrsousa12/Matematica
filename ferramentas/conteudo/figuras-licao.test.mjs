// Figura em lição que já existe: aplicarFiguras (regras), o comando (conferir, aprovar, --menos) e a migração que não apaga a figura.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { aplicarFiguras } from './figuras-licao.mjs';
import { juntar } from './migracao.mjs';
import { novaCaixa } from '../comandos/caixa.mjs';

const figura = { molde: 'fracao_barra', dados: { partes: 4, pintadas: 3 }, descricao: 'Barra com 3 de 4 partes pintadas.' };
const licoes = () => {
  const licao = { id: 'x', telas: [{ tipo: 'ideia', texto: 'a' }, { tipo: 'exemplo' }, { tipo: 'texto', texto: 'b', figura }] };
  return new Map([['x', { licao, caminho: 'x.json', conteudo: [licao] }]]);
};

test('aplicarFiguras: entra na tela de ideia e não muda o resto', () => {
  const l = licoes();
  const r = aplicarFiguras([{ licao: 'x', tela: 1, figura }], l);
  assert.deepEqual(r.problemas, []);
  assert.deepEqual(r.arquivos.get('x.json')[0].telas[0], { tipo: 'ideia', texto: 'a', figura });
});

test('aplicarFiguras: recusa lição ou tela que não existe, exemplo, tela com figura, sem descrição e dado errado', () => {
  const erro = (item) => { const r = aplicarFiguras([{ licao: 'x', tela: 1, figura, ...item }], licoes()); assert.equal(r.arquivos.size, 0); return r.problemas.join(); };
  assert.match(erro({ licao: 'z' }), /lição não existe/);
  assert.match(erro({ tela: 9 }), /tela não existe/);
  assert.match(erro({ tela: 2 }), /só entra em tela de ideia/);
  assert.match(erro({ tela: 3 }), /já tem figura/);
  assert.match(erro({ figura: { ...figura, descricao: ' ' } }), /sem "descricao"/);
  assert.match(erro({ figura: { ...figura, dados: { partes: 0, pintadas: 1 } } }), /x, tela 1:/);
});

test('migrar de novo mantém a figura da lição, só enquanto o texto da tela é o mesmo', () => {
  const nova = { id: 'b01', telas: [{ tipo: 'texto', texto: 'a' }, { tipo: 'texto', texto: 'mudou' }] };
  const velha = { id: 'b01', telas: [{ tipo: 'texto', texto: 'a', figura }, { tipo: 'texto', texto: 'b', figura }] };
  const [r] = juntar([nova], [velha], /^b\d{2}$/);
  assert.deepEqual(r.telas, [{ tipo: 'texto', texto: 'a', figura }, { tipo: 'texto', texto: 'mudou' }]);
});

const caixa = novaCaixa();
after(() => caixa.fechar());
test('comando: confere, recusa defeito, aprova sem as de --menos', () => {
  const cmd = 'ferramentas/figura-em-licao.mjs', arq = 'conteudo-2027/rascunho/teste-figuras.json';
  assert.equal(caixa.rodar([cmd]).status, 1);
  const ideias = (l) => l.telas.map((t, i) => [t, i + 1]).filter(([t]) => t.tipo === 'ideia').map(([, i]) => i);
  const nome = caixa.listar('conteudo-2027/licoes').find((n) => ideias(caixa.lerJson(`conteudo-2027/licoes/${n}`)[0]).length >= 2);
  assert.ok(nome, 'há uma lição com 2 telas de ideia para o teste');
  const caminho = `conteudo-2027/licoes/${nome}`;
  // na caixa, a lição volta a ficar sem figura
  const original = caixa.lerJson(caminho);
  original[0].telas.forEach((t) => { delete t.figura; });
  caixa.escrever(caminho, original);
  const alvo = original[0];
  const telas = ideias(alvo);
  caixa.escrever(arq, JSON.stringify(telas.slice(0, 2).map((tela) => ({ licao: alvo.id, tela, figura }))));
  const conf = caixa.rodar([cmd, arq]);
  assert.equal(conf.status, 0, conf.saida);
  assert.match(caixa.ler('materiais/lotes/teste-figuras.md'), /Barra com 3 de 4 partes pintadas/);
  const ap = caixa.rodar([cmd, arq, '--aprovar', '--menos', `${alvo.id}:${telas[1]}`]);
  assert.match(ap.saida, /1 figuras gravadas em 1 arquivos/);
  const depois = caixa.lerJson(caminho)[0];
  assert.deepEqual(depois.telas[telas[0] - 1].figura, figura);
  assert.equal(depois.telas[telas[1] - 1].figura, undefined);
  const repetida = caixa.rodar([cmd, arq]);
  assert.equal(repetida.status, 1);
  assert.match(repetida.saida, /FALHA .*já tem figura/);
});
