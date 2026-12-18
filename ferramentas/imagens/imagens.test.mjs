// Testes do recebimento de imagens (Fase 6, passo 6.1b): ler zip e pasta, ligar imagem e questão, medir, gravar e aprovar (só SVG).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { zipSemCompressao } from '../kahoot/kahoot.mjs';
import { lerEntrada } from './entrada.mjs';
import { ligarImagens, medirImagens, gravarImagens } from './receber-imagens.mjs';
import { lerEstadoImagens, moverImagens } from './aprovar-imagens.mjs';
import { textoConferencia, resumoImagens, linhaResumo, linhasImagem, atualizarFicha } from './ficha-imagens.mjs';
import { svgTeste } from './apoio-teste.mjs';

const pasta = () => mkdtempSync(join(tmpdir(), 'mat9-img-'));
const ok = svgTeste({ largura: 800, altura: 500 });
const item = (codigo, extra = {}) => ({ codigo, tipo: 'verdadeiro_falso', imagem: { descricao: 'Triângulo com lados 3, 4 e 5 cm.' }, ...extra });
const arquivos = (...nomes) => new Map(nomes.map(([cod, nome, buf]) => [cod, { nome, buf }]));

test('entrada: .json solto, zip com imagens, pasta; ignora lixo de sistema e as extensões em qualquer caixa', () => {
  const dir = pasta();
  writeFileSync(join(dir, 'r.json'), '[]');
  assert.deepEqual(lerEntrada(join(dir, 'r.json')), { texto: '[]', arquivos: new Map(), avisos: [] });
  const zip = zipSemCompressao([['lote/q.json', '[1]'], ['lote/A-L1-01.SVG', ok], ['lote/A-L1-02.png', 'x'], ['__MACOSX/lote/._q.json', 'lixo'],
    ['.DS_Store', 'lixo'], ['lote/A-L1-01.png', 'y'], ['lote/leia.txt', 'nada']]);
  writeFileSync(join(dir, 'r.zip'), zip);
  const z = lerEntrada(join(dir, 'r.zip'));
  assert.equal(z.texto, '[1]');
  assert.deepEqual([...z.arquivos.keys()], ['A-L1-01', 'A-L1-02']);
  assert.deepEqual(z.arquivos.get('A-L1-01').buf, ok);
  assert.match(z.avisos[0], /duas imagens com o código A-L1-01.*usei a primeira/);
  mkdirSync(join(dir, 'p/sub'), { recursive: true });
  writeFileSync(join(dir, 'p/q.json'), '[2]'); writeFileSync(join(dir, 'p/sub/A-L1-03.svg'), ok);
  const p = lerEntrada(join(dir, 'p'));
  assert.equal(p.texto, '[2]');
  assert.deepEqual([...p.arquivos.keys()], ['A-L1-03']);
});

test('entrada recusa: zip sem JSON, com dois JSON, zip estragado, zip bomba e pasta inexistente', () => {
  const dir = pasta();
  const sem = join(dir, 'sem.zip'); writeFileSync(sem, zipSemCompressao([['a.txt', 'x']]));
  assert.match(lerEntrada(sem).erro, /não achei o arquivo .json/);
  const dois = join(dir, 'dois.zip'); writeFileSync(dois, zipSemCompressao([['a.json', '[]'], ['b.json', '[]']]));
  assert.match(lerEntrada(dois).erro, /mais de um JSON \(a\.json, b\.json\)/);
  const ruim = join(dir, 'ruim.zip'); writeFileSync(ruim, 'isto não é um zip de verdade, só texto');
  assert.match(lerEntrada(ruim).erro, /Não é um arquivo \.zip/);
  const buf = zipSemCompressao([['a.json', '[]'], ['A-L1-01.svg', ok]]);
  buf[buf.indexOf(ok.subarray(0, 8)) + 20] ^= 0xff;   // um byte da imagem muda: o CRC não confere
  const corrompido = join(dir, 'corrompido.zip'); writeFileSync(corrompido, buf);
  assert.match(lerEntrada(corrompido).erro, /corrompido/);
  const bomba = zipSemCompressao([['a.json', '[]']]);
  bomba.writeUInt32LE(300 * 1024 * 1024, bomba.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02])) + 24);   // diz ter 300 MB descompactados
  const b = join(dir, 'bomba.zip'); writeFileSync(b, bomba);
  assert.match(lerEntrada(b).erro, /MB \(limite 200 MB\)/);
  assert.ok(lerEntrada(join(dir, 'nao-existe')).erro);
});

test('ligarImagens: liga pelo código, completa o campo e recusa o que não serve', () => {
  const itens = [
    item('A-L1-01'),                                              // 1: boa
    item('A-L1-02'),                                              // 2: arquivo falta
    item('A-L1-03'),                                              // 3: não é SVG (extensão)
    item('A-L1-04'),                                              // 4: SVG cortado
    item('A-L1-05'),                                              // 5: SVG com script
    item('A-L1-06', { codigo: undefined }),                       // 6: sem código
    { codigo: 'A-L1-07', tipo: 'verdadeiro_falso' },              // 7: sem campo imagem, mas veio arquivo
    item('A-L1-08', { imagem: 'texto solto' }),                   // 8: imagem em formato errado
    null, 'texto',                                                // 9 e 10: itens que nem são questão
    { tipo: 'numerica' },                                         // 11: sem imagem nem arquivo
    item('A-L1-01', { imagem: { descricao: 'Outra frase longa.', arquivo: 'x.svg', fonte: 'outra' } }),   // 12: código repetido, completa o campo
    item('A-L1-09'),                                              // 13: SVG sem viewBox
  ];
  const cortado = Buffer.from(ok.toString().replace('</svg>', ''));
  const semViewBox = Buffer.from(ok.toString().replace(/ viewBox="[^"]*"/, ''));
  const arqs = arquivos(['A-L1-01', 'A-L1-01.svg', ok], ['A-L1-03', 'A-L1-03.png', ok], ['A-L1-04', 'A-L1-04.svg', cortado],
    ['A-L1-05', 'A-L1-05.svg', svgTeste({ dentro: '<script>x()</script>' })], ['A-L1-07', 'A-L1-07.svg', ok], ['A-L1-09', 'A-L1-09.svg', semViewBox], ['SOBRA', 'SOBRA.svg', ok]);
  const r = ligarImagens(itens, arqs);
  assert.deepEqual(r.itens[0].imagem, { descricao: 'Triângulo com lados 3, 4 e 5 cm.', arquivo: 'A-L1-01.svg', fonte: 'gemini' });
  assert.deepEqual(r.itens[11].imagem, { descricao: 'Outra frase longa.', arquivo: 'A-L1-01.svg', fonte: 'gemini' });
  assert.deepEqual([...r.imagens.keys()], [1, 12]);
  assert.match(r.problemas[2][0], /arquivo A-L1-02\.svg não veio/);
  assert.match(r.problemas[3][0], /precisa ser SVG \(veio png\)/);
  assert.match(r.problemas[4][0], /cortado/);
  assert.match(r.problemas[5][0], /SVG com <script>/);
  assert.match(r.problemas[6][0], /não tem "codigo"/);
  assert.equal(r.problemas[7], undefined);
  assert.match(r.avisos[7][0], /não tem o campo "imagem": imagem ignorada/);
  assert.equal(r.itens[7].imagem, 'texto solto');
  assert.deepEqual(r.itens.slice(8, 11), [null, 'texto', { tipo: 'numerica' }]);
  assert.match(r.problemas[13][0], /sem viewBox válido/);
  assert.deepEqual(r.avisosLote, ['imagem SOBRA.svg: nenhuma questão usa este arquivo']);
  assert.equal(itens[0].imagem.arquivo, undefined, 'a lista original não muda');
});

test('medirImagens: pega o tamanho do viewBox e o peso, e só avisa do SVG pesado', () => {
  const leve = svgTeste({ largura: 640, altura: 480 }), pesado = svgTeste({ extra: 100 * 1024 });
  const r = medirImagens(new Map([[1, leve], [2, pesado]]));
  assert.deepEqual([r.info.get(1).largura, r.info.get(1).altura], [640, 480]);
  assert.equal(r.info.get(1).kb, Math.round(leve.length / 1024));
  assert.ok(r.info.get(2).kb >= 100);
  assert.equal(r.avisos[1], undefined);
  assert.match(r.avisos[2][0], /imagem com \d+ KB, acima do ideal \(80 KB\); entra assim mesmo/);
  assert.equal(medirImagens(new Map()).info.size, 0);
});

test('gravarImagens grava só as aceitas com imagem, refaz a pasta e resume os tamanhos', () => {
  const dir = join(pasta(), 'lote');
  const aceitas = [{ id: 'A_q051', imagem: { arquivo: 'A-L1-01.svg' } }, { id: 'A_q052' }, { id: 'A_q053', imagem: { arquivo: 'A-L1-03.svg' } }];
  const imagens = new Map([[1, ok], [3, ok], [9, ok]]), info = new Map([[1, { largura: 800, altura: 500, kb: 1 }], [3, { largura: 400, altura: 300, kb: 2 }]]);
  mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'velha.svg'), 'x');
  const resumo = gravarImagens(dir, aceitas, [1, 2, 3], imagens, info);
  assert.deepEqual(readdirSync(dir).sort(), ['A_q051.svg', 'A_q053.svg', 'imagens.json']);
  assert.deepEqual(Object.keys(resumo), ['A_q051', 'A_q053']);
  assert.equal(aceitas[0].imagem.arquivo, 'A_q051.svg');
  assert.equal(JSON.parse(readFileSync(join(dir, 'imagens.json'), 'utf8')).A_q053.largura, 400);
  gravarImagens(dir, [{ id: 'A_q051' }], [1], new Map(), new Map());
  assert.ok(!existsSync(dir), 'sem imagem nenhuma, a pasta some');
});

test('aprovar-imagens: lê o estado do rascunho e move as imagens para o id definitivo', () => {
  const base = pasta();
  assert.deepEqual(lerEstadoImagens(join(base, 'nao-existe')), { ids: new Set(), conferencia: {} });
  const rasc = join(base, 'rascunho'); mkdirSync(rasc);
  writeFileSync(join(rasc, 'A_q051.svg'), ok); writeFileSync(join(rasc, 'A_q052.svg'), ok); writeFileSync(join(rasc, 'imagens.json'), '{}');
  assert.deepEqual(lerEstadoImagens(rasc), { ids: new Set(['A_q051', 'A_q052']), conferencia: {} });
  writeFileSync(join(rasc, 'conferencia.json'), JSON.stringify({ A_q051: { estado: 'ok' } }));
  assert.deepEqual(lerEstadoImagens(rasc).conferencia, { A_q051: { estado: 'ok' } });
  const destino = join(base, 'imagens');
  moverImagens(rasc, [{ id: 'A_q060', habilidade: 'A', imagem: {} }, { id: 'A_q061', habilidade: 'A' }], [{ de: 'A_q051', para: 'A_q060' }, { de: 'A_q053', para: 'A_q061' }], destino);
  assert.deepEqual(readdirSync(join(destino, 'A')), ['A_q060.svg']);
  assert.ok(!existsSync(rasc), 'a pasta do rascunho (com a imagem tirada pelo professor) some');
});

test('ficha das imagens: textos, resumo, linhas por questão e atualização da ficha pronta', () => {
  const qs = [{ id: 'A_q051', imagem: { descricao: 'Triângulo 3-4-5.' } }, { id: 'A_q052' }, { id: 'A_q053', imagem: { descricao: 'Outra.' } }, { id: 'A_q054', imagem: { descricao: 'Mais uma.' } }];
  const conf = { A_q051: { estado: 'ok' }, A_q053: { estado: 'problema', motivo: 'o 8 devia ser 6' } };
  assert.deepEqual([textoConferencia(undefined), textoConferencia(conf.A_q051), textoConferencia(conf.A_q053)], ['sem conferência', 'rótulos conferidos', 'PROBLEMA: o 8 devia ser 6']);
  const r = resumoImagens(qs, conf);
  assert.deepEqual(r, { total: 3, conferidas: 1, problemas: 1, faltam: ['A_q054'] });
  assert.equal(resumoImagens([{ id: 'x' }]).total, 0);
  assert.equal(linhaResumo(r), '- Imagens: 1 conferidas, 1 com problema, 1 sem conferência');
  assert.deepEqual(linhasImagem(qs[0], { largura: 800, altura: 500, kb: 12 }, undefined, '../x'),
    ['![Triângulo 3-4-5.](../x/A_q051.svg)', '_Imagem:_ Triângulo 3-4-5. SVG 800 × 500, 12 KB', '_Conferência da imagem:_ sem conferência']);
  assert.match(linhasImagem(qs[0], { largura: 8, altura: 5, kb: 1 }, conf.A_q051, '.')[1], /SVG 8 × 5, 1 KB$/);
  assert.match(linhasImagem(qs[0], undefined, undefined, '.')[1], /tamanho não registrado/);
  const md = ['- Imagens: 0 conferidas, 0 com problema, 3 sem conferência', '### A_q051 (código X) · numérica', '_Conferência da imagem:_ sem conferência', '### A_q052 · V/F', 'texto', '### A_q053 · V/F', '_Conferência da imagem:_ sem conferência'].join('\n');
  const novo = atualizarFicha(md, qs, conf).split('\n');
  assert.equal(novo[0], '- Imagens: 1 conferidas, 1 com problema, 1 sem conferência');
  assert.equal(novo[2], '_Conferência da imagem:_ rótulos conferidos');
  assert.equal(novo[4], 'texto');
  assert.equal(novo[6], '_Conferência da imagem:_ PROBLEMA: o 8 devia ser 6');
});
