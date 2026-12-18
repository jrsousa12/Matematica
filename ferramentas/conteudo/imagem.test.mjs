// Regras da imagem da questão (Fase 6, passo 6.1a; só SVG desde 18/12/2026). Os SVG de teste vêm de ../imagens/apoio-teste.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { conferirQuestao } from './regras-questao.mjs';
import { problemasImagem, citaFiguraSemImagem, chaveQuestao, lerSvg, conferirArquivoImagem, imagensSobrando } from './regras-imagem.mjs';
import { svgTeste } from '../imagens/apoio-teste.mjs';

const base = {
  id: '9N1.7_q051', habilidade: '9N1.7', dificuldade: 'facil', contextualizada: false, uso: 'pratica', ativa: true,
  fonte: { tipo: 'ia' }, enunciado: 'Qual fração da pizza foi comida?', explicacao_acerto: 'Isso.', explicacao_erro: 'Reveja.',
  tipo: 'verdadeiro_falso', correta: true,
};
const imagem = { arquivo: '9N1.7_q051.svg', descricao: 'Pizza dividida em 8 partes, 3 delas sem fatia.', fonte: 'gemini' };
const q = { ...base, imagem };
const tem = (x, trecho) => assert.ok(problemasImagem(x).some((p) => p.includes(trecho)), `esperava "${trecho}": ${problemasImagem(x)}`);

test('campo imagem: questão boa passa e cada defeito é acusado', () => {
  assert.deepEqual(problemasImagem(q), []);
  assert.deepEqual(conferirQuestao(q, { habilidades: new Set(['9N1.7']) }), []);
  assert.deepEqual(problemasImagem(base), [], 'sem imagem também passa');
  tem({ ...q, imagem: 'x.svg' }, 'precisa ser { arquivo');
  tem({ ...q, imagem: null }, 'precisa ser { arquivo');
  tem({ ...q, imagem: [] }, 'precisa ser { arquivo');
  tem({ ...q, imagem: { ...imagem, descricao: '' } }, 'descricao');
  tem({ ...q, imagem: { ...imagem, descricao: 'curta' } }, 'descricao');
  tem({ ...q, imagem: { ...imagem, fonte: 'canva' } }, '"fonte"');
  tem({ ...q, imagem: { ...imagem, arquivo: 'a.png' } }, '.svg');
  tem({ ...q, imagem: { ...imagem, arquivo: 'pasta/a.svg' } }, '.svg');
  tem({ ...q, imagem: { ...imagem, arquivo: undefined } }, '.svg');
  tem({ ...q, imagem: { ...imagem, largura: 5 } }, 'campo(s) que não existem');
  tem({ ...q, figura: { molde: 'x', dados: {} } }, 'não podem estar juntas');
});

test('"na figura" sem figura nem imagem é falha; com imagem ou figura não é', () => {
  for (const txt of ['Observe a figura e responda.', 'Na figura, qual é o ângulo?', 'Veja a imagem abaixo.', 'O gráfico abaixo mostra', 'A figura ao lado', 'Na <strong>figura</strong>']) {
    assert.ok(citaFiguraSemImagem({ enunciado: txt }), txt);
    tem({ ...base, enunciado: txt }, 'não tem "figura" nem "imagem"');
  }
  assert.ok(!citaFiguraSemImagem({ enunciado: 'Na figura, qual é o ângulo?', imagem }));
  assert.ok(!citaFiguraSemImagem({ enunciado: 'Na figura, qual é o ângulo?', figura: {} }));
  assert.ok(!citaFiguraSemImagem({ enunciado: 'Uma imagem projetada na parede tem 1,2 m.' }), 'a palavra solta não basta');
  assert.ok(!citaFiguraSemImagem({}), 'sem enunciado não quebra');
});

test('enunciado igual só é repetido se a imagem também for igual', () => {
  const outra = { ...q, imagem: { ...imagem, descricao: 'Barra dividida em 5 partes, 2 pintadas.' } };
  assert.equal(chaveQuestao(q), chaveQuestao({ ...q }));
  assert.notEqual(chaveQuestao(q), chaveQuestao(outra));
  assert.notEqual(chaveQuestao(q), chaveQuestao(base));
});

test('lerSvg lê o viewBox e recusa cada perigo, SVG cortado, sem viewBox e arquivo que não é SVG', () => {
  assert.deepEqual(lerSvg(svgTeste()), { largura: 400, altura: 300 });
  assert.deepEqual(lerSvg(svgTeste({ largura: 640.4, altura: 479.6 })), { largura: 640, altura: 480 }, 'arredonda');
  assert.deepEqual(lerSvg(Buffer.concat([Buffer.from('\uFEFF<?xml version="1.0"?>\n<!-- feito no Gemini -->\n'), svgTeste()])), { largura: 400, altura: 300 }, 'BOM, <?xml e comentário antes');
  assert.deepEqual(lerSvg(Buffer.from(svgTeste().toString().replace('viewBox="0 0 400 300"', "viewBox='0,0,200,100'"))), { largura: 200, altura: 100 }, 'aspas simples e vírgulas');
  assert.match(lerSvg(Buffer.from('PNG')).erro, /não é um arquivo SVG/);
  assert.match(lerSvg(Buffer.from('<html><svg viewBox="0 0 1 1"></svg></html>')).erro, /não é um arquivo SVG/);
  assert.match(lerSvg(Buffer.from(svgTeste().toString().replace('</svg>', ''))).erro, /cortado/);
  assert.match(lerSvg(Buffer.from(svgTeste().toString().replace(/ viewBox="[^"]*"/, ''))).erro, /sem viewBox válido/);
  assert.match(lerSvg(svgTeste({ largura: 0 })).erro, /sem viewBox válido/);
  assert.match(lerSvg(svgTeste({ altura: 0 })).erro, /sem viewBox válido/);
  const perigos = [['<script>alert(1)</script>', /<script>/], ['<foreignObject><p>x</p></foreignObject>', /foreignObject/], ['<iframe src="a"></iframe>', /mídia ou página/],
    ['<video></video>', /mídia ou página/], ['<image href="#a"/>', /imagem colada/], ['<a href="https://x.com"><text>x</text></a>', /link para fora/],
    ['<rect fill="url(https://x.com/a)"/>', /url\(\) para fora/], ['<style>@import "a.css";</style>', /@import/], ['<text>javascript:x</text>', /javascript:/],
    ['<!ENTITY a "b">', /entidade/]];
  for (const [dentro, re] of perigos) assert.match(lerSvg(svgTeste({ dentro })).erro, re, dentro);
  assert.match(lerSvg(svgTeste({ abre: 'onload="x()"' })).erro, /atributo de evento/);
  assert.match(lerSvg(Buffer.from(svgTeste().toString().replace('<svg ', '<!DOCTYPE svg [<!ENTITY a "b">]><svg '))).erro, /entidade|não é um arquivo SVG/);
  assert.deepEqual(lerSvg(svgTeste({ dentro: '<defs><linearGradient id="g"/></defs><rect fill="url(#g)"/><use href="#g"/>' })), { largura: 400, altura: 300 }, 'referência dentro do arquivo é permitida');
});

test('arquivo da imagem: nome, existência, SVG ruim (falha) e peso (só aviso)', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'mat9-img-'));
  try {
    mkdirSync(join(pasta, '9N1.7'));
    const grava = (buf, nome = '9N1.7_q051.svg') => writeFileSync(join(pasta, '9N1.7', nome), buf);
    assert.match(conferirArquivoImagem(q, pasta).problemas[0], /não encontrado/);
    assert.deepEqual(conferirArquivoImagem(base, pasta), { problemas: [], avisos: [] }, 'sem imagem nada a conferir');
    grava(svgTeste());
    assert.deepEqual(conferirArquivoImagem(q, pasta), { problemas: [], avisos: [] });
    grava(svgTeste({ extra: 90 * 1024 }));
    const r = conferirArquivoImagem(q, pasta);
    assert.deepEqual(r.problemas, [], 'pesado entra assim mesmo');
    assert.equal(r.avisos.length, 1);
    assert.match(r.avisos[0], /9\d KB.*ideal é até 80/);
    grava(Buffer.from('isto não é uma imagem, é só texto qualquer'));
    assert.match(conferirArquivoImagem(q, pasta).problemas[0], /não é um arquivo SVG/);
    grava(svgTeste({ dentro: '<script>x()</script>' }));
    assert.match(conferirArquivoImagem(q, pasta).problemas[0], /imagem: SVG com <script>/);
    grava(svgTeste());
    assert.match(conferirArquivoImagem({ ...q, imagem: { ...imagem, arquivo: 'outro.svg' } }, pasta).problemas[0], /precisa se chamar 9N1\.7_q051\.svg/);
    assert.deepEqual(imagensSobrando([q], pasta), []);
    grava(svgTeste(), '9N1.7_q099.svg');
    writeFileSync(join(pasta, '9N1.7', 'leia.txt'), 'não é imagem');
    assert.deepEqual(imagensSobrando([q], pasta), ['imagens/9N1.7/9N1.7_q099.svg: nenhuma questão usa este arquivo']);
    assert.deepEqual(imagensSobrando([q], join(pasta, 'nao-existe')), []);
  } finally { rmSync(pasta, { recursive: true, force: true }); }
});
