// Testes do recebimento de imagens (Fase 6, passo 6.1b): ler zip e pasta, ligar imagem e questão, reduzir, gravar e aprovar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { zipSemCompressao } from '../kahoot/kahoot.mjs';
import { lerWebp } from '../conteudo/regras-imagem.mjs';
import { lerEntrada } from './entrada.mjs';
import { ligarImagens, finalizarImagens, gravarImagens } from './receber-imagens.mjs';
import { reduzirWebps } from './reduzir.mjs';
import { lerEstadoImagens, moverImagens } from './aprovar-imagens.mjs';
import { textoConferencia, resumoImagens, linhaResumo, linhasImagem, atualizarFicha } from './ficha-imagens.mjs';
import { webpFalso, webpsReais } from './apoio-teste.mjs';

const pasta = () => mkdtempSync(join(tmpdir(), 'mat9-img-'));
const ok = webpFalso('VP8X', 800, 500);
const item = (codigo, extra = {}) => ({ codigo, tipo: 'verdadeiro_falso', imagem: { descricao: 'Triângulo com lados 3, 4 e 5 cm.' }, ...extra });
const arquivos = (...nomes) => new Map(nomes.map(([cod, nome, buf]) => [cod, { nome, buf }]));

test('entrada: .json solto, zip com imagens, pasta; ignora lixo de sistema e as extensões em qualquer caixa', () => {
  const dir = pasta();
  writeFileSync(join(dir, 'r.json'), '[]');
  assert.deepEqual(lerEntrada(join(dir, 'r.json')), { texto: '[]', arquivos: new Map(), avisos: [] });
  const zip = zipSemCompressao([['lote/q.json', '[1]'], ['lote/A-L1-01.WEBP', ok], ['lote/A-L1-02.png', 'x'], ['__MACOSX/lote/._q.json', 'lixo'],
    ['.DS_Store', 'lixo'], ['lote/A-L1-01.png', 'y'], ['lote/leia.txt', 'nada']]);
  writeFileSync(join(dir, 'r.zip'), zip);
  const z = lerEntrada(join(dir, 'r.zip'));
  assert.equal(z.texto, '[1]');
  assert.deepEqual([...z.arquivos.keys()], ['A-L1-01', 'A-L1-02']);
  assert.deepEqual(z.arquivos.get('A-L1-01').buf, ok);
  assert.match(z.avisos[0], /duas imagens com o código A-L1-01.*usei a primeira/);
  mkdirSync(join(dir, 'p/sub'), { recursive: true });
  writeFileSync(join(dir, 'p/q.json'), '[2]'); writeFileSync(join(dir, 'p/sub/A-L1-03.webp'), ok);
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
  const buf = zipSemCompressao([['a.json', '[]'], ['A-L1-01.webp', ok]]);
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
    item('A-L1-03'),                                              // 3: não é WebP (extensão)
    item('A-L1-04'),                                              // 4: WebP cortado
    item('A-L1-05'),                                              // 5: estreita demais
    item('A-L1-06', { codigo: undefined }),                       // 6: sem código
    { codigo: 'A-L1-07', tipo: 'verdadeiro_falso' },              // 7: sem campo imagem, mas veio arquivo
    item('A-L1-08', { imagem: 'texto solto' }),                   // 8: imagem em formato errado
    null, 'texto',                                                // 9 e 10: itens que nem são questão
    { tipo: 'numerica' },                                         // 11: sem imagem nem arquivo
    item('A-L1-01', { imagem: { descricao: 'Outra frase longa.', arquivo: 'x.webp', fonte: 'outra' } }),   // 12: código repetido, completa o campo
  ];
  const cortado = webpFalso('VP8X', 800, 500, 100).subarray(0, 40);
  const arqs = arquivos(['A-L1-01', 'A-L1-01.webp', ok], ['A-L1-03', 'A-L1-03.png', ok], ['A-L1-04', 'A-L1-04.webp', cortado],
    ['A-L1-05', 'A-L1-05.webp', webpFalso('VP8X', 200, 100)], ['A-L1-07', 'A-L1-07.webp', ok], ['SOBRA', 'SOBRA.webp', ok]);
  const r = ligarImagens(itens, arqs);
  assert.deepEqual(r.itens[0].imagem, { descricao: 'Triângulo com lados 3, 4 e 5 cm.', arquivo: 'A-L1-01.webp', fonte: 'gemini' });
  assert.deepEqual(r.itens[11].imagem, { descricao: 'Outra frase longa.', arquivo: 'A-L1-01.webp', fonte: 'gemini' });
  assert.deepEqual([...r.imagens.keys()], [1, 12]);
  assert.match(r.problemas[2][0], /arquivo A-L1-02\.webp não veio/);
  assert.match(r.problemas[3][0], /precisa ser WebP \(veio png\)/);
  assert.match(r.problemas[4][0], /cortado/);
  assert.match(r.problemas[5][0], /200 px de largura \(mínimo 300/);
  assert.match(r.problemas[6][0], /não tem "codigo"/);
  assert.equal(r.problemas[7], undefined);
  assert.match(r.avisos[7][0], /não tem o campo "imagem": imagem ignorada/);
  assert.equal(r.itens[7].imagem, 'texto solto');
  assert.deepEqual(r.itens.slice(8, 11), [null, 'texto', { tipo: 'numerica' }]);
  assert.deepEqual(r.avisosLote, ['imagem SOBRA.webp: nenhuma questão usa este arquivo']);
  assert.equal(itens[0].imagem.arquivo, undefined, 'a lista original não muda');
});

test('finalizarImagens: reduz o que passa de 800 px ou 80 KB, mantém o resto e avisa o que ficou acima', async () => {
  const grande = webpFalso('VP8X', 1600, 1000, 20 * 1024), pesada = webpFalso('VP8X', 700, 500, 100 * 1024), boa = ok;
  const reduzida = webpFalso('VP8X', 800, 500, 10 * 1024);
  const chamadas = [];
  const reduzir = async (lista) => { chamadas.push(lista.length); return lista.map(() => reduzida); };
  const r = await finalizarImagens(new Map([[1, grande], [2, pesada], [3, boa]]), reduzir);
  assert.deepEqual(chamadas, [2], 'só as duas grandes vão para a redução');
  assert.equal(r.imagens.get(1), reduzida); assert.equal(r.imagens.get(2), reduzida); assert.equal(r.imagens.get(3), boa);
  assert.equal(r.info.get(1).reduzida, true); assert.equal(r.info.get(3).reduzida, false);
  assert.deepEqual([r.info.get(1).largura, r.info.get(1).altura], [800, 500]);
  assert.match(r.avisos[1][0], /reduzida de 1600 px e \d+ KB para 800 px e \d+ KB/);
  assert.equal(r.avisos[3], undefined);
  // redução que piora, estraga ou deixa estreita é descartada; o que continua acima só avisa e entra
  const ruins = [webpFalso('VP8X', 1600, 1000, 50 * 1024), Buffer.from('lixo'), webpFalso('VP8X', 100, 100)];
  const r2 = await finalizarImagens(new Map([[1, webpFalso('VP8X', 1600, 1000)], [2, webpFalso('VP8X', 1600, 1000)], [3, webpFalso('VP8X', 1600, 1000)]]), async () => ruins);
  assert.equal(r2.info.get(1).reduzida, false); assert.equal(r2.info.get(2).reduzida, false); assert.equal(r2.info.get(3).reduzida, false);
  assert.match(r2.avisos[1][0], /1600 px e \d+ KB, acima do ideal \(800 px, 80 KB\); entra assim mesmo/);
  assert.equal((await finalizarImagens(new Map(), async () => [])).info.size, 0);
});

test('reduzirWebps: imagem de verdade de 1600 px vira 800 px e fica mais leve; lista vazia não abre navegador', async () => {
  assert.deepEqual(await reduzirWebps([]), []);
  const [grande, pequena] = await webpsReais([{ largura: 1600, altura: 1000, ruido: 4000 }, { largura: 400, altura: 300 }]);
  assert.equal(lerWebp(grande).largura, 1600);
  const [a, b] = await reduzirWebps([grande, pequena]);
  assert.deepEqual([lerWebp(a).largura, lerWebp(a).altura], [800, 500]);
  assert.ok(a.length < grande.length, `${a.length} < ${grande.length}`);
  assert.equal(lerWebp(b).largura, 400, 'imagem pequena não é ampliada');
  const r = await finalizarImagens(new Map([[1, grande]]));
  assert.equal(r.info.get(1).reduzida, true);
  assert.equal(r.info.get(1).largura, 800);
});

test('gravarImagens grava só as aceitas com imagem, refaz a pasta e resume os tamanhos', () => {
  const dir = join(pasta(), 'lote');
  const aceitas = [{ id: 'A_q051', imagem: { arquivo: 'A-L1-01.webp' } }, { id: 'A_q052' }, { id: 'A_q053', imagem: { arquivo: 'A-L1-03.webp' } }];
  const imagens = new Map([[1, ok], [3, ok], [9, ok]]), info = new Map([[1, { largura: 800, altura: 500, kb: 1, reduzida: false }], [3, { largura: 800, altura: 500, kb: 1, reduzida: true }]]);
  mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'velha.webp'), 'x');
  const resumo = gravarImagens(dir, aceitas, [1, 2, 3], imagens, info);
  assert.deepEqual(readdirSync(dir).sort(), ['A_q051.webp', 'A_q053.webp', 'imagens.json']);
  assert.deepEqual(Object.keys(resumo), ['A_q051', 'A_q053']);
  assert.equal(aceitas[0].imagem.arquivo, 'A_q051.webp');
  assert.equal(JSON.parse(readFileSync(join(dir, 'imagens.json'), 'utf8')).A_q053.reduzida, true);
  gravarImagens(dir, [{ id: 'A_q051' }], [1], new Map(), new Map());
  assert.ok(!existsSync(dir), 'sem imagem nenhuma, a pasta some');
});

test('aprovar-imagens: lê o estado do rascunho e move as imagens para o id definitivo', () => {
  const base = pasta();
  assert.deepEqual(lerEstadoImagens(join(base, 'nao-existe')), { ids: new Set(), conferencia: {} });
  const rasc = join(base, 'rascunho'); mkdirSync(rasc);
  writeFileSync(join(rasc, 'A_q051.webp'), ok); writeFileSync(join(rasc, 'A_q052.webp'), ok); writeFileSync(join(rasc, 'imagens.json'), '{}');
  assert.deepEqual(lerEstadoImagens(rasc), { ids: new Set(['A_q051', 'A_q052']), conferencia: {} });
  writeFileSync(join(rasc, 'conferencia.json'), JSON.stringify({ A_q051: { estado: 'ok' } }));
  assert.deepEqual(lerEstadoImagens(rasc).conferencia, { A_q051: { estado: 'ok' } });
  const destino = join(base, 'imagens');
  moverImagens(rasc, [{ id: 'A_q060', habilidade: 'A', imagem: {} }, { id: 'A_q061', habilidade: 'A' }], [{ de: 'A_q051', para: 'A_q060' }, { de: 'A_q053', para: 'A_q061' }], destino);
  assert.deepEqual(readdirSync(join(destino, 'A')), ['A_q060.webp']);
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
  assert.deepEqual(linhasImagem(qs[0], { largura: 800, altura: 500, kb: 12, reduzida: true }, undefined, '../x'),
    ['![Triângulo 3-4-5.](../x/A_q051.webp)', '_Imagem:_ Triângulo 3-4-5. 800 × 500 px, 12 KB (reduzida)', '_Conferência da imagem:_ sem conferência']);
  assert.match(linhasImagem(qs[0], { largura: 8, altura: 5, kb: 1, reduzida: false }, conf.A_q051, '.')[1], /8 × 5 px, 1 KB$/);
  assert.match(linhasImagem(qs[0], undefined, undefined, '.')[1], /tamanho não registrado/);
  const md = ['- Imagens: 0 conferidas, 0 com problema, 3 sem conferência', '### A_q051 (código X) · numérica', '_Conferência da imagem:_ sem conferência', '### A_q052 · V/F', 'texto', '### A_q053 · V/F', '_Conferência da imagem:_ sem conferência'].join('\n');
  const novo = atualizarFicha(md, qs, conf).split('\n');
  assert.equal(novo[0], '- Imagens: 1 conferidas, 1 com problema, 1 sem conferência');
  assert.equal(novo[2], '_Conferência da imagem:_ rótulos conferidos');
  assert.equal(novo[4], 'texto');
  assert.equal(novo[6], '_Conferência da imagem:_ PROBLEMA: o 8 devia ser 6');
});
