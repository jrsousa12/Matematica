// Testes do publicar-conteudo.mjs: cada bimestre leva só as suas habilidades, sem os campos do leitor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarPublicacao } from './publicar-conteudo.mjs';
import { lerConteudo } from './conteudo/leitor.mjs';

test('publicação: 4 bimestres + índice, todas as questões e lições, cada uma no seu bimestre', () => {
  const { erros, arquivos } = gerarPublicacao();
  assert.deepEqual(erros, []);
  const indice = JSON.parse(arquivos['indice.json']);
  const bimDe = new Map(indice.habilidades.map((h) => [h.codigo, h.bimestre]));
  const c = lerConteudo();
  let questoes = 0;
  let licoes = 0;
  for (const b of indice.bimestres) {
    const p = JSON.parse(arquivos[b.arquivo]);
    assert.equal(p.questoes.length, b.questoes);
    assert.match(b.marca, /^[0-9a-f]{12}$/);
    assert.equal(p.marca, b.marca);
    assert.ok(b.licoes > 0, `bimestre ${b.numero} tem lições`);
    for (const item of [...p.questoes, ...p.licoes]) {
      assert.equal(bimDe.get(item.habilidade), b.numero, item.id);
      assert.equal(item.arquivo, undefined);
      assert.equal(item.habilidadeDoArquivo, undefined);
    }
    questoes += p.questoes.length;
    licoes += p.licoes.length;
  }
  assert.equal(questoes, c.questoes.length);
  assert.equal(licoes, c.licoes.length);
  assert.equal(indice.content_version, c.indice.content_version);
  assert.match(indice.marca, /^[0-9a-f]{12}$/);
});
