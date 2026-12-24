// Fase 6, passo 6.1b: o caminho inteiro das imagens pelos comandos, numa cópia do repositório (caixa de areia):
// gerar-pedido-ia (tabela de códigos) -> receber-lote com .zip (liga, mede, recusa; só SVG) -> aprovar-lote (conferência do Claude, move a imagem).
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { novaCaixa, RAIZ } from './caixa.mjs';
import { zipSemCompressao } from '../kahoot/kahoot.mjs';
import { lerSvg } from '../conteudo/regras-imagem.mjs';
import { svgTeste } from '../imagens/apoio-teste.mjs';

let cx;
// Imagens que o repositório de verdade já publica (o piloto da 9N1.7, por exemplo): o teste soma as suas.
const reais = JSON.parse(readFileSync(join(RAIZ, 'app-matematica-9ano/js/data/2027/indice.json'), 'utf8')).bimestres;
const qtdReais = reais.reduce((s, b) => s + (b.imagens?.length ?? 0), 0);
const pesada = svgTeste({ largura: 800, altura: 500, extra: 90 * 1024 }), boa = svgTeste({ largura: 700, altura: 400 });
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());

const questao = (spec, i, rotulo) => ({
  codigo: spec.codigo, tipo: 'verdadeiro_falso', dificuldade: 'facil', contextualizada: false, correta: true,
  enunciado: spec.imagem ? `Na figura, o triângulo ${rotulo}${i} é retângulo.` : `O triângulo ${rotulo}${i} tem três lados.`,
  ...(spec.imagem ? { imagem: { descricao: `Triângulo ${rotulo}${i} com os lados 3, 4 e 5 cm.` } } : {}),
  explicacao_acerto: 'Correto! É isso mesmo.', explicacao_erro: 'É verdadeiro, confira os lados.',
});
const zip = (specs, imagens, rotulo = 'A') => zipSemCompressao([
  ['lote/questoes.json', JSON.stringify(specs.map((s, i) => questao(s, i + 1, rotulo)))],
  ...Object.entries(imagens).map(([cod, buf]) => [`lote/${cod}.svg`, buf]),
]);

test('gerar-pedido-ia grava a tabela de códigos e o pedido a mostra', () => {
  const r = cx.rodar(['ferramentas/gerar-pedido-ia.mjs', '--habilidade', '9G1.1', '--quantidade', '6', '--numero', '2']);
  assert.equal(r.status, 0, r.saida);
  const specs = cx.lerJson('materiais/pedidos-gemini/9G1.1.codigos.json');
  assert.equal(specs.length, 6);
  assert.equal(specs[0].codigo, '9G1.1-L2-01');
  assert.equal(specs.filter((s) => s.imagem).length, 3);
  assert.match(cx.ler('materiais/pedidos-gemini/9G1.1.md'), /\| 9G1\.1-L2-01 \|/);
  assert.equal(cx.rodar(['ferramentas/gerar-pedido-ia.mjs', '--habilidade', '9G1.1', '--numero', '0']).status, 1);
});

test('receber-lote com .zip: liga as imagens, mede, avisa a pesada, avisa o que difere do pedido e grava ficha e rascunho', () => {
  const specs = cx.lerJson('materiais/pedidos-gemini/9G1.1.codigos.json');
  const [c1, c2, c3] = specs.filter((s) => s.imagem).map((s) => s.codigo);
  cx.escreverBytes('lote1.zip', zip(specs, { [c1]: pesada, [c2]: boa, [c3]: boa }));
  const r = cx.rodar(['ferramentas/receber-lote.mjs', 'lote1.zip', '--habilidade', '9G1.1', '--lote', 'caixa-img']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /Lote caixa-img: 6 aceitas, 0 recusadas/);
  const rascunho = cx.lerJson('conteudo-2027/rascunho/caixa-img.json');
  assert.ok(rascunho.every((q) => q.codigo === undefined), 'o código não vai para a questão');
  const comImagem = rascunho.filter((q) => q.imagem);
  assert.equal(comImagem.length, 3);
  const pasta = 'conteudo-2027/rascunho/imagens/caixa-img';
  const resumo = cx.lerJson(`${pasta}/imagens.json`);
  for (const q of comImagem) {
    assert.equal(q.imagem.arquivo, `${q.id}.svg`);
    assert.ok(cx.existe(`${pasta}/${q.id}.svg`), q.id);
  }
  assert.deepEqual(Object.values(resumo).map((i) => [i.largura, i.altura]), [[800, 500], [700, 400], [700, 400]]);
  const ficha = cx.ler('materiais/lotes/caixa-img.md');
  assert.match(ficha, /\(código 9G1\.1-L2-01\)/);
  assert.match(ficha, /imagem com \d+ KB, acima do ideal \(80 KB\); entra assim mesmo/);
  assert.match(ficha, /o pedido era (múltipla escolha|numérica)/, 'a diferença do pedido vira aviso (as questões do teste são todas V ou F)');
});

test('conferencia.mjs anota ok e problema, atualiza a ficha e o conferir-lote mostra o que falta', () => {
  const rascunho = cx.lerJson('conteudo-2027/rascunho/caixa-img.json');
  const [um, dois, tres] = rascunho.filter((q) => q.imagem).map((q) => q.id);
  const ficha = () => cx.ler('materiais/lotes/caixa-img.md');
  assert.match(ficha(), /- Imagens: 0 conferidas, 0 com problema, 3 sem conferência/);
  assert.match(ficha(), new RegExp(`!\\[Triângulo [^\\]]*\\]\\(\\.\\./\\.\\./conteudo-2027/rascunho/imagens/caixa-img/${um}\\.svg\\)`));
  assert.match(ficha(), /_Imagem:_ Triângulo .* SVG 800 × 500, \d+ KB/);
  const antes = cx.rodar(['ferramentas/conferir-lote.mjs', 'caixa-img']);
  assert.equal(antes.status, 0, antes.saida);
  assert.match(antes.saida, new RegExp(`AVISO ${um}: imagem sem a conferência do Claude`));
  const lista = cx.rodar(['ferramentas/imagens/conferencia.mjs', 'caixa-img']);
  assert.match(lista.saida, /3 imagens|Imagens do lote caixa-img: 3; 0 conferidas, 0 com problema, 3 sem conferência/);
  let r = cx.rodar(['ferramentas/imagens/conferencia.mjs', 'caixa-img', um.slice(-4), 'ok']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /rótulos conferidos/);
  r = cx.rodar(['ferramentas/imagens/conferencia.mjs', 'caixa-img', dois, 'problema', 'o', '8', 'devia', 'ser', '6']);
  assert.match(r.saida, /PROBLEMA: o 8 devia ser 6/);
  assert.deepEqual(cx.lerJson('conteudo-2027/rascunho/imagens/caixa-img/conferencia.json'), { [um]: { estado: 'ok' }, [dois]: { estado: 'problema', motivo: 'o 8 devia ser 6' } });
  assert.match(ficha(), /- Imagens: 1 conferidas, 1 com problema, 1 sem conferência/);
  assert.match(ficha(), /_Conferência da imagem:_ PROBLEMA: o 8 devia ser 6/);
  const depois = cx.rodar(['ferramentas/conferir-lote.mjs', 'caixa-img']);
  assert.equal(depois.status, 1);
  assert.match(depois.saida, new RegExp(`FALHA ${dois}: imagem com problema na conferência \\(o 8 devia ser 6\\)`));
  assert.match(depois.saida, new RegExp(`AVISO ${tres}: imagem sem a conferência`));
  for (const [args, msg] of [[[], /Uso:/], [['caixa-img', 'q999', 'ok'], /Nenhuma questão do lote/], [['caixa-img', rascunho.find((q) => !q.imagem).id, 'ok'], /não tem imagem/],
    [['caixa-img', um, 'talvez'], /Diga "ok" ou "problema"/], [['caixa-img', um, 'problema'], /escreva o motivo/], [['nao-existe'], /Uso:/]]) {
    const e = cx.rodar(['ferramentas/imagens/conferencia.mjs', ...args]);
    assert.equal(e.status, 1, args.join(' '));
    assert.match(e.saida, msg);
  }
  cx.apagar('conteudo-2027/rascunho/imagens/caixa-img/conferencia.json');
  cx.apagar('materiais/lotes/caixa-img.md');
  assert.equal(cx.rodar(['ferramentas/imagens/conferencia.mjs', 'caixa-img', um, 'ok']).status, 0, 'sem ficha, só grava a conferência');
  cx.apagar('conteudo-2027/rascunho/imagens/caixa-img/conferencia.json');
});

test('aprovar-lote: sem a conferência do Claude não aprova; com ela a imagem vai para conteudo-2027/imagens com o id definitivo', () => {
  const antes = cx.lerJson('conteudo-2027/questoes/9G1.1.json').length;
  // A 9G1.1 já tem imagens reais no banco: o teste conta só o que ele mesmo traz.
  const imagensAntes = cx.lerJson('conteudo-2027/questoes/9G1.1.json').filter((q) => q.imagem).length;
  const arquivosAntes = cx.listar('conteudo-2027/imagens/9G1.1').length;
  const r = cx.rodar(['ferramentas/aprovar-lote.mjs', 'caixa-img']);
  assert.equal(r.status, 1);
  assert.match(r.saida, /sem a conferência do Claude/);
  assert.equal(cx.lerJson('conteudo-2027/questoes/9G1.1.json').length, antes, 'nada entrou no banco');
  assert.ok(cx.existe('conteudo-2027/rascunho/caixa-img.json'));
  const rascunho = cx.lerJson('conteudo-2027/rascunho/caixa-img.json');
  const [um, dois, tres] = rascunho.filter((q) => q.imagem).map((q) => q.id);
  cx.escrever('conteudo-2027/rascunho/imagens/caixa-img/conferencia.json', { [um]: { estado: 'ok' }, [dois]: { estado: 'problema', motivo: 'o 8 devia ser 6' }, [tres]: { estado: 'ok' } });
  const p = cx.rodar(['ferramentas/aprovar-lote.mjs', 'caixa-img']);
  assert.equal(p.status, 1);
  assert.match(p.saida, /com problema na conferência \(o 8 devia ser 6\)/);
  cx.escrever('conteudo-2027/rascunho/imagens/caixa-img/conferencia.json', { [um]: { estado: 'ok' }, [tres]: { estado: 'ok' } });
  const ok = cx.rodar(['ferramentas/aprovar-lote.mjs', 'caixa-img', '--menos', dois]);
  assert.equal(ok.status, 0, ok.saida);
  const banco = cx.lerJson('conteudo-2027/questoes/9G1.1.json');
  const novas = banco.filter((q) => q.imagem);
  assert.equal(novas.length, imagensAntes + 2, 'a questão tirada pelo professor ficou de fora');
  for (const q of novas) {
    assert.equal(q.imagem.arquivo, `${q.id}.svg`);
    assert.ok(lerSvg(cx.lerBytes(`conteudo-2027/imagens/9G1.1/${q.id}.svg`)).largura > 0);
  }
  assert.deepEqual(cx.listar('conteudo-2027/imagens/9G1.1').length, arquivosAntes + 2);
  assert.ok(!cx.existe('conteudo-2027/rascunho/imagens/caixa-img'), 'a pasta do rascunho some, com a imagem da questão tirada');
  assert.equal(cx.rodar(['ferramentas/conferir-estrutura-2027.mjs']).status, 0, 'o conferidor aceita o banco com as imagens novas');
});

test('6.1c: o aprovar-lote publica as imagens no app e no painel, o índice lista por bimestre e o conferir-versoes acusa imagem velha, sobrando ou faltando', () => {
  const novas = cx.lerJson('conteudo-2027/questoes/9G1.1.json').filter((q) => q.imagem).map((q) => q.id);
  const indice = cx.lerJson('app-matematica-9ano/js/data/2027/indice.json');
  const bim = indice.habilidades.find((h) => h.codigo === '9G1.1').bimestre;
  // O bimestre lista também as imagens das outras habilidades dele; aqui só importam as da 9G1.1.
  assert.deepEqual(indice.bimestres.find((b) => b.numero === bim).imagens.filter((i) => i.startsWith('9G1.1/')), novas.map((id) => `9G1.1/${id}.svg`).sort());
  for (const b of indice.bimestres.filter((x) => x.numero !== bim)) assert.deepEqual(b.imagens, reais.find((r) => r.numero === b.numero).imagens, 'os outros bimestres ficam como estavam (sem imagem, não ganham a lista)');
  for (const base of ['app-matematica-9ano', 'painel-professor-9ano']) {
    assert.deepEqual(cx.listar(`${base}/imagens/2027/9G1.1`).sort(), novas.map((id) => `${id}.svg`).sort());
    assert.ok(cx.lerBytes(`${base}/imagens/2027/9G1.1/${novas[0]}.svg`).equals(cx.lerBytes(`conteudo-2027/imagens/9G1.1/${novas[0]}.svg`)));
  }
  assert.ok(!/const ARQUIVOS = \[[\s\S]*?\];/.exec(cx.ler('app-matematica-9ano/sw.js'))[0].includes('imagens/2027'), 'as imagens ficam fora da lista ARQUIVOS do sw.js');
  const versoes = () => cx.rodar(['ferramentas/conferir-versoes.mjs']);
  assert.match(versoes().saida, new RegExp(`OK +imagens em app-matematica-9ano em dia com o conteudo-2027 \\(${2 + qtdReais} imagens\\)`));
  assert.equal(versoes().status, 0, versoes().saida);
  cx.escreverBytes(`app-matematica-9ano/imagens/2027/9G1.1/${novas[0]}.svg`, Buffer.from('<svg viewBox="0 0 1 1"></svg>'));
  cx.apagar(`painel-professor-9ano/imagens/2027/9G1.1/${novas[1]}.svg`);
  cx.escreverBytes('painel-professor-9ano/imagens/2027/9G1.1/q999.svg', svgTeste());
  const ruim = versoes();
  assert.equal(ruim.status, 1);
  assert.match(ruim.saida, new RegExp(`FALHA +app-matematica-9ano/imagens/2027/ desatualizada \\(9G1\\.1/${novas[0]}\\.svg\\)`));
  assert.match(ruim.saida, new RegExp(`FALHA +painel-professor-9ano/imagens/2027/ desatualizada \\(9G1\\.1/${novas[1]}\\.svg, 9G1\\.1/q999\\.svg\\)`));
  const pub = cx.rodar(['ferramentas/publicar-conteudo.mjs']);
  assert.match(pub.saida, new RegExp(`${2 + qtdReais} imagens em imagens/2027/`));
  assert.equal(versoes().status, 0, 'publicar de novo conserta tudo e apaga a imagem que sobrava');
  assert.ok(!cx.existe('painel-professor-9ano/imagens/2027/9G1.1/q999.svg'));
  cx.apagar(`conteudo-2027/imagens/9G1.1/${novas[1]}.svg`);
  const falta = cx.rodar(['ferramentas/publicar-conteudo.mjs']);
  assert.equal(falta.status, 1, 'imagem que a questão cita e não existe impede a publicação');
  assert.match(falta.saida, new RegExp(`FALHA +${novas[1]}: imagem não encontrada`));
  cx.escreverBytes(`conteudo-2027/imagens/9G1.1/${novas[1]}.svg`, cx.lerBytes(`app-matematica-9ano/imagens/2027/9G1.1/${novas[1]}.svg`));
});

test('receber-lote recusa só a questão cuja imagem falta, está cortada ou tem script; zip ruim e tabela inexistente param', () => {
  const specs = cx.lerJson('materiais/pedidos-gemini/9G1.1.codigos.json').map((s) => ({ ...s, codigo: s.codigo.replace('-L2-', '-L3-') }));
  cx.escrever('tabela-l3.json', specs);
  const [c1, c2, c3] = specs.filter((s) => s.imagem).map((s) => s.codigo);
  const cortada = Buffer.from(boa.toString().replace('</svg>', '')), comScript = svgTeste({ dentro: '<script>x()</script>' });
  cx.escreverBytes('lote3.zip', zip(specs, { [c1]: cortada, [c2]: comScript, ZZ: boa }, 'B'));
  const r = cx.rodar(['ferramentas/receber-lote.mjs', 'lote3.zip', '--habilidade', '9G1.1', '--lote', 'caixa-ruim', '--codigos', 'tabela-l3.json']);
  assert.equal(r.status, 2, r.saida);
  assert.match(r.saida, /3 aceitas, 3 recusadas/);
  assert.match(r.saida, new RegExp(`RECUSADA #\\d+ \\(${c1}\\).*cortado`));
  assert.match(r.saida, new RegExp(`\\(${c2}\\).*SVG com <script>`));
  assert.match(r.saida, new RegExp(`\\(${c3}\\).*${c3}\\.svg não veio`));
  assert.match(r.saida, /ZZ\.svg: nenhuma questão usa este arquivo/);
  assert.equal(cx.lerJson('conteudo-2027/rascunho/caixa-ruim.json').length, 3);
  cx.escrever('ruim.zip', 'isto não é um zip');
  const z = cx.rodar(['ferramentas/receber-lote.mjs', 'ruim.zip', '--habilidade', '9G1.1']);
  assert.equal(z.status, 1);
  assert.match(z.saida, /FALHA ruim\.zip: Não é um arquivo \.zip/);
  const t = cx.rodar(['ferramentas/receber-lote.mjs', 'lote3.zip', '--habilidade', '9G1.1', '--codigos', 'nao-existe.json']);
  assert.equal(t.status, 1);
  assert.match(t.saida, /Tabela de códigos não encontrada/);
});
