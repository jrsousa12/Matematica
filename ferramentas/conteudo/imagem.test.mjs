// Regras da imagem da questão (Fase 6, passo 6.1a). Os WebP são montados aqui, só com o cabeçalho que o conferidor lê.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { conferirQuestao } from './regras-questao.mjs';
import { problemasImagem, citaFiguraSemImagem, chaveQuestao, lerWebp, conferirArquivoImagem, imagensSobrando } from './regras-imagem.mjs';

// tipo: 'VP8X' | 'VP8L' | 'VP8 '. extra = bytes a mais no fim (para pesar). O tamanho do RIFF sempre bate com o arquivo.
export function webp(tipo, largura, altura, extra = 0) {
  const corpo = Buffer.alloc(Math.max(18, 8 + (tipo === 'VP8X' ? 10 : tipo === 'VP8L' ? 5 : 10)) + extra);
  corpo.write(tipo, 0, 'latin1');
  if (tipo === 'VP8X') { corpo.writeUInt32LE(10, 4); corpo.writeUIntLE(largura - 1, 12, 3); corpo.writeUIntLE(altura - 1, 15, 3); }
  if (tipo === 'VP8L') { corpo.writeUInt32LE(5, 4); corpo[8] = 0x2f; corpo.writeUInt32LE((largura - 1) | ((altura - 1) << 14), 9); }
  if (tipo === 'VP8 ') { corpo.writeUInt32LE(10, 4); corpo.set([0x9d, 0x01, 0x2a], 11); corpo.writeUInt16LE(largura, 14); corpo.writeUInt16LE(altura, 16); }
  const topo = Buffer.alloc(12);
  topo.write('RIFF', 0, 'latin1'); topo.writeUInt32LE(corpo.length + 4, 4); topo.write('WEBP', 8, 'latin1');
  return Buffer.concat([topo, corpo]);
}

const base = {
  id: '9N1.7_q051', habilidade: '9N1.7', dificuldade: 'facil', contextualizada: false, uso: 'pratica', ativa: true,
  fonte: { tipo: 'ia' }, enunciado: 'Qual fração da pizza foi comida?', explicacao_acerto: 'Isso.', explicacao_erro: 'Reveja.',
  tipo: 'verdadeiro_falso', correta: true,
};
const imagem = { arquivo: '9N1.7_q051.webp', descricao: 'Pizza dividida em 8 partes, 3 delas sem fatia.', fonte: 'gemini' };
const q = { ...base, imagem };
const tem = (x, trecho) => assert.ok(problemasImagem(x).some((p) => p.includes(trecho)), `esperava "${trecho}": ${problemasImagem(x)}`);

test('campo imagem: questão boa passa e cada defeito é acusado', () => {
  assert.deepEqual(problemasImagem(q), []);
  assert.deepEqual(conferirQuestao(q, { habilidades: new Set(['9N1.7']) }), []);
  assert.deepEqual(problemasImagem(base), [], 'sem imagem também passa');
  tem({ ...q, imagem: 'x.webp' }, 'precisa ser { arquivo');
  tem({ ...q, imagem: null }, 'precisa ser { arquivo');
  tem({ ...q, imagem: [] }, 'precisa ser { arquivo');
  tem({ ...q, imagem: { ...imagem, descricao: '' } }, 'descricao');
  tem({ ...q, imagem: { ...imagem, descricao: 'curta' } }, 'descricao');
  tem({ ...q, imagem: { ...imagem, fonte: 'canva' } }, '"fonte"');
  tem({ ...q, imagem: { ...imagem, arquivo: 'a.png' } }, '.webp');
  tem({ ...q, imagem: { ...imagem, arquivo: 'pasta/a.webp' } }, '.webp');
  tem({ ...q, imagem: { ...imagem, arquivo: undefined } }, '.webp');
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

test('lerWebp lê largura e altura dos três tipos e recusa arquivo ruim', () => {
  for (const t of ['VP8X', 'VP8L', 'VP8 ']) assert.deepEqual(lerWebp(webp(t, 640, 480)), { largura: 640, altura: 480 }, t);
  assert.match(lerWebp(Buffer.from('PNG')).erro, /pequeno demais/);
  const png = webp('VP8X', 10, 10); png.write('PNG!', 0, 'latin1');
  assert.match(lerWebp(png).erro, /não é um arquivo WebP/);
  assert.match(lerWebp(webp('VP8X', 640, 480, 50).subarray(0, 40)).erro, /cortado/);
  const l = webp('VP8L', 10, 10); l[20] = 0; assert.match(lerWebp(l).erro, /sem perdas/);
  const v = webp('VP8 ', 10, 10); v[23] = 0; assert.match(lerWebp(v).erro, /com perdas/);
  const x = webp('VP8X', 10, 10); x.write('ABCD', 12, 'latin1'); assert.match(lerWebp(x).erro, /desconhecido/);
});

test('arquivo da imagem: nome, existência, largura mínima (falha) e tamanho (só aviso)', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'mat9-img-'));
  try {
    mkdirSync(join(pasta, '9N1.7'));
    const grava = (buf, nome = '9N1.7_q051.webp') => writeFileSync(join(pasta, '9N1.7', nome), buf);
    assert.match(conferirArquivoImagem(q, pasta).problemas[0], /não encontrado/);
    assert.deepEqual(conferirArquivoImagem(base, pasta), { problemas: [], avisos: [] }, 'sem imagem nada a conferir');
    grava(webp('VP8L', 800, 600));
    assert.deepEqual(conferirArquivoImagem(q, pasta), { problemas: [], avisos: [] });
    grava(webp('VP8L', 299, 300));
    assert.match(conferirArquivoImagem(q, pasta).problemas[0], /299 px.*mínimo 300/);
    grava(webp('VP8L', 1200, 900, 130 * 1024));
    const r = conferirArquivoImagem(q, pasta);
    assert.deepEqual(r.problemas, [], 'grande e pesada entra assim mesmo');
    assert.equal(r.avisos.length, 2);
    assert.match(r.avisos[0], /1200 px/); assert.match(r.avisos[1], /KB/);
    grava(Buffer.from('isto não é uma imagem, é só texto qualquer'));
    assert.match(conferirArquivoImagem(q, pasta).problemas[0], /não é um arquivo WebP/);
    grava(webp('VP8L', 800, 600));
    assert.match(conferirArquivoImagem({ ...q, imagem: { ...imagem, arquivo: 'outro.webp' } }, pasta).problemas[0], /precisa se chamar 9N1\.7_q051\.webp/);
    assert.deepEqual(imagensSobrando([q], pasta), []);
    grava(webp('VP8L', 800, 600), '9N1.7_q099.webp');
    assert.deepEqual(imagensSobrando([q], pasta), ['imagens/9N1.7/9N1.7_q099.webp: nenhuma questão usa este arquivo']);
    assert.deepEqual(imagensSobrando([q], join(pasta, 'nao-existe')), []);
  } finally { rmSync(pasta, { recursive: true, force: true }); }
});
