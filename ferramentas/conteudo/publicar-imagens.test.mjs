// Testes do publicar-imagens.mjs (6.1c): ler as imagens usadas, listar por bimestre, comparar e gravar o destino, e a publicação inteira com imagem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lerImagens, listaDoBimestre, diferencasImagens, gravarImagens } from './publicar-imagens.mjs';
import { gerarPublicacao } from '../publicar-conteudo.mjs';
import { PASTA } from './leitor.mjs';
import { svgTeste } from '../imagens/apoio-teste.mjs';

const temp = () => mkdtempSync(join(tmpdir(), 'mat9-pubimg-'));
const q = (id, hab, imagem = true) => ({ id, habilidade: hab, ...(imagem ? { imagem: { arquivo: `${id}.svg`, descricao: 'Triângulo com lados 3, 4 e 5', fonte: 'gemini' } } : {}) });
const salvar = (pasta, rel, conteudo) => { mkdirSync(join(pasta, rel, '..'), { recursive: true }); writeFileSync(join(pasta, rel), conteudo); };

test('lerImagens lê só o que as questões usam e avisa da imagem que falta no disco', () => {
  const pasta = temp();
  salvar(pasta, '9G1.1/9G1.1_q051.svg', svgTeste());
  salvar(pasta, '9G1.1/9G1.1_q099.svg', svgTeste());
  const { arquivos, erros } = lerImagens([q('9G1.1_q051', '9G1.1'), q('9G1.1_q052', '9G1.1'), q('9G1.1_q001', '9G1.1', false)], pasta);
  assert.deepEqual(Object.keys(arquivos), ['9G1.1/9G1.1_q051.svg']);
  assert.deepEqual(erros, ['9G1.1_q052: imagem não encontrada em imagens/9G1.1/9G1.1_q052.svg']);
  assert.deepEqual(listaDoBimestre(arquivos, [q('9G1.1_q052', '9G1.1'), q('9G1.1_q051', '9G1.1'), q('9G1.1_q001', '9G1.1', false)]), ['9G1.1/9G1.1_q051.svg']);
  assert.deepEqual(lerImagens([], join(pasta, 'nao-existe')), { arquivos: {}, erros: [] });
  rmSync(pasta, { recursive: true });
});

test('gravarImagens e diferencasImagens: grava, acusa conteúdo diferente, apaga o que saiu e limpa pastas vazias', () => {
  const destino = join(temp(), 'imagens', '2027');
  const a = svgTeste(), b = svgTeste({ largura: 500 });
  gravarImagens(destino, {});
  assert.ok(!existsSync(destino), 'sem imagem nenhuma, a pasta nem é criada');
  assert.deepEqual(diferencasImagens(destino, {}), { velhas: [], sobrando: [] });
  gravarImagens(destino, { '9G1.1/x.svg': a, '9N1.7/y.svg': b });
  assert.deepEqual(diferencasImagens(destino, { '9G1.1/x.svg': a, '9N1.7/y.svg': b }), { velhas: [], sobrando: [] });
  assert.deepEqual(diferencasImagens(destino, { '9G1.1/x.svg': b, '9N1.7/y.svg': b, '9N1.7/z.svg': a }), { velhas: ['9G1.1/x.svg', '9N1.7/z.svg'], sobrando: [] });
  assert.deepEqual(diferencasImagens(destino, { '9G1.1/x.svg': a }), { velhas: [], sobrando: ['9N1.7/y.svg'] });
  gravarImagens(destino, { '9G1.1/x.svg': a });
  assert.deepEqual(readdirSync(destino), ['9G1.1'], 'a pasta da habilidade que ficou vazia sumiu');
  assert.ok(readFileSync(join(destino, '9G1.1/x.svg')).equals(a));
  gravarImagens(destino, {});
  assert.ok(!existsSync(destino), 'sem nenhuma imagem a pasta some');
});

test('gerarPublicacao com imagem: lista no bimestre certo, bytes iguais, erro se a imagem faltar', () => {
  const pasta = temp();
  cpSync(join(PASTA, 'indice.json'), join(pasta, 'indice.json'));
  const hab = JSON.parse(readFileSync(join(pasta, 'indice.json'), 'utf8')).habilidades.find((h) => h.codigo === '9G1.1');
  salvar(pasta, 'questoes/9G1.1.json', JSON.stringify([q('9G1.1_q051', '9G1.1'), q('9G1.1_q052', '9G1.1'), q('9G1.1_q001', '9G1.1', false)]));
  salvar(pasta, 'imagens/9G1.1/9G1.1_q051.svg', svgTeste());
  const { erros, arquivos, imagens } = gerarPublicacao(pasta);
  assert.deepEqual(erros, ['9G1.1_q052: imagem não encontrada em imagens/9G1.1/9G1.1_q052.svg']);
  assert.deepEqual(Object.keys(imagens), ['9G1.1/9G1.1_q051.svg']);
  const indice = JSON.parse(arquivos['indice.json']);
  for (const b of indice.bimestres) assert.deepEqual(b.imagens, b.numero === hab.bimestre ? ['9G1.1/9G1.1_q051.svg'] : undefined);
  rmSync(pasta, { recursive: true });
});
