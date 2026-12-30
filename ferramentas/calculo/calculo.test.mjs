import test from 'node:test';
import assert from 'node:assert/strict';
import { avaliar, valorAlternativa, ultimoNumero, Q } from './racional.mjs';
import { resolverDireto } from './auto.mjs';

const v = (txt) => avaliar(txt).toString();

test('aritmética exata com sinais, ordem e parênteses', () => {
  assert.equal(v('4 + 3 × 5'), '19');
  assert.equal(v('(−9) + 4'), '-5');
  assert.equal(v('−10 + 18 − 12 + 3'), '-1');
  assert.equal(v('(−80) ÷ (−5) ÷ (−2)'), '-8');
  assert.equal(v('10 − (6 − (4 − 9))'), '-1');
});

test('frações e decimais sem erro de arredondamento', () => {
  assert.equal(v('(2/7) + (3/7)'), '5/7');
  assert.equal(v('2 − (3/5) + (1/10)'), '3/2');
  assert.equal(v('0,1 + 0,2'), '3/10');
  assert.equal(v('1,4 × 0,6'), '21/25');
  assert.equal(v('7,5 ÷ 1,5'), '5');
});

test('porcentagem e números em pt-BR', () => {
  assert.equal(v('50% × 84'), '42');
  assert.equal(v('800 × (1 + 5%)'), '840');
  assert.equal(v('1.250 − 380'), '870');
  assert.equal(v('R$ 46,25'), '185/4');
});

test('expressão inválida lança erro (divisão por zero, símbolo estranho)', () => {
  assert.throws(() => avaliar('3 ÷ 0'));
  assert.throws(() => avaliar('3 + abc'));
});

test('valor de alternativa: só aceita valores puros', () => {
  assert.equal(valorAlternativa('R$ 46,25').toString(), '185/4');
  assert.equal(valorAlternativa('−R$ 90').toString(), '-90');
  assert.equal(valorAlternativa('(5/7)').toString(), '5/7');
  assert.equal(valorAlternativa('35%').toString(), '7/20');
  assert.equal(valorAlternativa('120 copos').toString(), '120');
  assert.equal(valorAlternativa('80 km/h').toString(), '80');
  assert.equal(valorAlternativa('2,5 m/s').toString(), '5/2');
  assert.equal(valorAlternativa('80 km/h + 5'), null);
  assert.equal(valorAlternativa('50 − 3 × 12 = R$ 14'), null);
  assert.equal(valorAlternativa('(3/0)'), null);
});

test('último número do texto', () => {
  assert.equal(ultimoNumero('Equipe Azul, por 25 pontos').toString(), '25');
  assert.equal(ultimoNumero('50 − 3 × 12 = R$ 14').toString(), '14');
});

test('resolvedor automático: resolve conta direta e recusa problema em texto', () => {
  assert.equal(resolverDireto('Qual é o resultado de 246 + 138?').valor.toString(), '384');
  assert.equal(resolverDireto('Quanto é 50% de 84?').valor.toString(), '42');
  assert.equal(resolverDireto('Resolva a expressão: −10 + 18 − 12 + 3.').valor.toString(), '-1');
  assert.equal(resolverDireto('Lucas tinha 85 figurinhas e ganhou mais 47. Quantas ficou?'), null);
  assert.ok(new Q(2n, 4n).igual(new Q(1n, 2n)));
});

test('conferência por conta: numérica, múltipla escolha e verdadeiro ou falso (formato 2027)', async () => {
  const { conferirPorConta } = await import('./conferir-questao.mjs');
  const rodar = (q) => {
    const cont = { auto: 0, manual: 0, lida: 0, vf: 0, pendente: [], repetidas: [] }, falhas = [];
    conferirPorConta(q, { cont, falha: (_, m) => falhas.push(m), detalhe: false });
    return { cont, falhas };
  };
  assert.equal(rodar({ id: 'x', tipo: 'numerica', enunciado: 'Calcule 3 + 4.', resposta: '7' }).falhas.length, 0);
  assert.match(rodar({ id: 'x', tipo: 'numerica', enunciado: 'Calcule 3 + 4.', resposta: '8' }).falhas[0], /a "resposta" diz 8/);
  assert.deepEqual(rodar({ id: 'x', tipo: 'numerica', enunciado: 'Quantas ficou?', resposta: '8' }).cont.pendente, ['x']);
  const me = { id: 'x', tipo: 'multipla_escolha', enunciado: 'Calcule 3 + 4.', alternativas: ['6', '7', '8', '9'], correta: 'A' };
  assert.match(rodar(me).falhas[0], /letra B/);
  const olimpiada = { ...me, prova: 'obmep', alternativas: ['5', '6', '8', '9', '7'], correta: 'E' };
  assert.equal(rodar(olimpiada).falhas.length, 0);
  assert.match(rodar({ ...olimpiada, correta: 'A' }).falhas[0], /letra E/);
  assert.match(rodar({ ...olimpiada, prova: undefined }).falhas[0], /invalidas/);
  assert.equal(rodar({ id: 'x', tipo: 'verdadeiro_falso', correta: true }).cont.vf, 1);
});

test('conferência por conta: porcentagem, forma irredutível e leitura à mão', async () => {
  const { conferirPorConta } = await import('./conferir-questao.mjs');
  const rodar = (q) => {
    const cont = { auto: 0, manual: 0, lida: 0, vf: 0, pendente: [], repetidas: [] }, falhas = [];
    conferirPorConta(q, { cont, falha: (_, m) => falhas.push(m), detalhe: false });
    return { cont, falhas };
  };
  // Porcentagem: a conta dá o número (75) e a alternativa é "75%" (= 3/4): confere
  const pct = { id: 'x', tipo: 'multipla_escolha', enunciado: 'Qual porcentagem?', alternativas: ['30%', '70%', '75%', '80%'], correta: 'C', conta: '(30 ÷ 40) × 100' };
  assert.equal(rodar(pct).falhas.length, 0);
  // Forma irredutível: 6/9 vale 2/3 mas não é irredutível, então não é outra resposta certa
  const irr = { id: 'x', tipo: 'multipla_escolha', enunciado: 'Qual é a forma irredutível da fração 12/18?', alternativas: ['6/9', '2/3', '3/4', '4/6'], correta: 'B', conta: '12 ÷ 18' };
  assert.equal(rodar(irr).falhas.length, 0);
  // Sem a pergunta de forma irredutível, o mesmo caso continua sendo duas respostas certas
  const dup = { ...irr, enunciado: 'Qual é o valor de 12/18?' };
  assert.match(rodar(dup).falhas[0], /duas respostas certas/);
  // Leitura à mão tem prioridade sobre o automático (raiz cúbica)
  const raiz = { id: '9N1.6_q093', tipo: 'multipla_escolha', enunciado: 'Qual é o valor de ∛(−64)?', alternativas: ['8', '4', '−4', 'Não existe'], correta: 'C' };
  assert.equal(rodar(raiz).falhas.length, 0);
});

test('potência e decomposição em fatores primos', async () => {
  const { conferirPorConta } = await import('./conferir-questao.mjs');
  const { avaliar } = await import('./racional.mjs');
  assert.equal(avaliar('2*3^2').toString(), '18');
  assert.equal(avaliar('2^3*5').toString(), '40');
  assert.deepEqual(['−2^2', '(−2)^2', '3 × −2^2', '+2^2', '−−3', '5 − −50%'].map((x) => avaliar(x).toString()), ['-4', '4', '-12', '4', '3', '11/2']);
  const rodar = (q) => {
    const cont = { auto: 0, manual: 0, lida: 0, vf: 0, pendente: [], repetidas: [] }, falhas = [];
    conferirPorConta(q, { cont, falha: (_, m) => falhas.push(m), detalhe: false });
    return falhas;
  };
  const alts = ['2 × 9', '3 × 6', '2 × 3<sup>2</sup>', '2<sup>2</sup> × 3'];
  const fat = { id: 'x', tipo: 'multipla_escolha', enunciado: 'Qual é a decomposição do número 18 em fatores primos?', alternativas: alts, correta: 'C', conta: '2 × 3 × 3' };
  assert.equal(rodar(fat).length, 0);
  assert.match(rodar({ ...fat, correta: 'A' })[0], /forma pedida|letra/);
  // Sem a pergunta de fatores primos, "2 × 9" e "3 × 6" também contam como respostas certas
  assert.match(rodar({ ...fat, enunciado: 'Qual é o produto que vale 18?' })[0], /duas respostas certas/);
});

test('regras de texto: emoji, tags e texto simples da ficha', async () => {
  const { problemasDeTexto, textoSimples } = await import('../conteudo/regras-texto.mjs');
  assert.deepEqual(problemasDeTexto('2<sup>3</sup> e <span class="frac"><span>1</span><span>2</span></span>'), []);
  assert.equal(problemasDeTexto('Muito bem 😀').length, 1);
  assert.match(problemasDeTexto('<div>x</div>')[0], /div/);
  assert.deepEqual(problemasDeTexto('0,58 < 0,60 e 3 <4'), ['HTML fora do padrão (4)']);   // '<' de comparação não é tag; '<4' colado é
  assert.equal(textoSimples('−<span class="frac"><span>3</span><span>4</span></span> e 2<sup>3</sup>'), '−(3/4) e 2^3');
});

test('respostas compactas: letra, valor com vírgula e recusa de linha ilegível ou repetida', async () => {
  const { lerRespostas } = await import('./solucoes-compactas.mjs');
  const r = lerRespostas('# comentário\n\n9A1.1 001C 002=10.5 003=7/9');
  assert.deepEqual(r.lidas, { '9A1.1_q001': 'C' });
  assert.deepEqual(r.solucoes, { '9A1.1_q002': '10,5', '9A1.1_q003': '7/9' });
  assert.throws(() => lerRespostas('9A1.1 001F'), /ilegível/);
  assert.throws(() => lerRespostas('9A1.1 001C 001D'), /repetida/);
});

test('gabarito numérico escrito com ponto vale como decimal, igual no app', async () => {
  const { conferirPorConta } = await import('./conferir-questao.mjs');
  const falhas = [], cont = { manual: 0, auto: 0, pendente: [] };
  conferirPorConta({ id: 'x', tipo: 'numerica', enunciado: '', conta: '3/2', resposta: '1.5' }, { cont, falha: (q, m) => falhas.push(m) });
  assert.deepEqual(falhas, []);
});
