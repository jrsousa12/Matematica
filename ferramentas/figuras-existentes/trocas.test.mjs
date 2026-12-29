// Troca de figura que mostrava a resposta (29/12/2026): motor { trocar: true }, ficha, página e as regras do 4º bimestre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { aplicarAjustes, trocarNoBanco } from './aplicar.mjs';
import { fichaDasFiguras } from './ficha.mjs';
import { paginaDasFiguras } from './pagina.mjs';
import { lerConteudo } from '../conteudo/leitor.mjs';
import { desenhar } from '../../app-matematica-9ano/js/figuras/figuras.js';

const TROCAS = { '9A1.7': 15, '9A1.8': 1, '9A2.4': 8, '9E2.3': 3, '9G2.2': 19 };
const VELHA = { molde: 'tabela', dados: { cabecalho: ['a', 'b'], linhas: [['1', '2']] } };
const c = lerConteudo();
const base = (hab) => c.questoes.filter((q) => q.habilidade === hab).map((q) => (q.figura ? { ...q, figura: VELHA } : q));
const regras = async (hab) => (await import(`./regras/trocas-${hab}.mjs`)).gerarAjustes;

test('trocas do 4º bimestre: 46 figuras válidas, sem mexer em mais nada da questão', async () => {
  for (const [hab, n] of Object.entries(TROCAS)) {
    const qs = base(hab), { ajustes, sem } = (await regras(hab))(qs);
    assert.equal(ajustes.length, n, hab); assert.deepEqual(sem, []);
    const { novas, problemas } = aplicarAjustes(qs, ajustes, new Set([hab]), { trocar: true });
    assert.deepEqual(problemas, []); assert.equal(novas.length, n);
    for (const q of novas) {
      const { figura, ...resto } = q, { figura: _, ...antes } = qs.find((x) => x.id === q.id);
      assert.deepEqual(resto, antes, q.id);
      assert.deepEqual(desenhar(figura).erros, [], q.id);
      assert.ok(figura.descricao, `${q.id} sem descrição para o leitor de tela`);
    }
  }
});

test('nenhuma troca mostra a resposta: numérica sem o valor pedido, a não ser que ele já venha no enunciado ou seja linha comum da tabela ou da reta', async () => {
  const COMUNS = ['9G2.2_q072'];   // a reta de 1 a 13 tem todos os números; a resposta (7) é uma contagem
  for (const hab of Object.keys(TROCAS)) {
    const qs = base(hab);
    for (const a of (await regras(hab))(qs).ajustes) {
      const q = qs.find((x) => x.id === a.id);
      if (q.tipo !== 'numerica' || COMUNS.includes(q.id)) continue;
      const nums = (t) => (t.replace(/−/g, '-').match(/-?\d+(,\d+)?/g) ?? []);
      const visivel = nums(desenhar(a.figura).svg.replace(/<title[\s\S]*?<\/title>/g, ' ').match(/<text[^>]*>[\s\S]*?<\/text>/g).map((t) => t.replace(/<[^>]+>/g, ' ')).join(' ') + ' ' + a.figura.descricao);
      const noTexto = nums(q.enunciado.replace(/<[^>]+>/g, ' '));
      const r = String(q.resposta).replace('.', ',');
      assert.ok(!visivel.includes(r) || noTexto.includes(r), `${q.id} mostra ${r}`);
    }
  }
});

test('trocar recusa questão sem figura e figura igual; sem o modo trocar, questão com figura continua recusada', () => {
  const q = { ...base('9A1.8').find((x) => x.id === '9A1.8_q058') }, H = new Set(['9A1.8']);
  const nova = { molde: 'reta_numerica', dados: { inicio: 0, fim: 5, passo: 1 } };
  assert.match(aplicarAjustes([{ ...q, figura: undefined }], [{ id: q.id, figura: nova }], H, { trocar: true }).problemas[0], /não há figura para trocar/);
  assert.match(aplicarAjustes([q], [{ id: q.id, figura: VELHA }], H, { trocar: true }).problemas[0], /igual à de hoje/);
  assert.match(aplicarAjustes([q], [{ id: q.id, enunciado: 'Outro?', figura: nova }], H).problemas[0], /já tem figura/);
  assert.match(trocarNoBanco([q], [{ ...q, figura: nova }]).problemas[0], /já tem figura no banco/);
  const r = trocarNoBanco([q], [{ ...q, figura: nova }], [], { trocar: true });
  assert.deepEqual([r.trocadas, r.problemas, r.banco[0].figura], [[q.id], [], nova]);
});

test('ficha e página de troca: dizem que só a figura muda e a página mostra a figura de hoje', async () => {
  const qs = base('9E2.3'), novas = aplicarAjustes(qs, (await regras('9E2.3'))(qs).ajustes, new Set(['9E2.3']), { trocar: true }).novas;
  const ficha = fichaDasFiguras({ lote: 'trocas-9E2.3', habilidade: '9E2.3', data: '2026-12-29', novas, antes: qs, total: 50, sem: [], trocar: true });
  assert.match(ficha, /3 questões\*\* de 50 ativas trocam a figura/); assert.match(ficha, /muda só a figura/);
  assert.match(ficha, /\*\*Enunciado:\*\*/); assert.doesNotMatch(ficha, /\*\*Antes:\*\*/);
  const pag = paginaDasFiguras({ titulo: 'T', estilo: '', toque: '', grupos: [{ habilidade: '9E2.3', novas, antes: qs, total: 50, comVisual: 25 }] });
  assert.equal(pag.match(/Ver a figura de hoje/g).length, 3);
  assert.match(pag, /não muda: 25 de 50/); assert.doesNotMatch(pag, /undefined/);
});
