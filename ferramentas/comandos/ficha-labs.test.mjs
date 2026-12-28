// ficha-labs.mjs: a ficha com os textos dos 12 laboratórios para o professor revisar com o Gemini. Caminho normal,
// proteção da ficha que já existe e defeitos plantados (laboratório novo fora da lista). Numa cópia do repositório.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

let cx;
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());

const FICHA = 'materiais/lotes/textos-laboratorios.md';
const PIZZA = 'app-matematica-9ano/js/motor/lab-pizza.js';
const rodar = (...args) => cx.rodar(['ferramentas/ficha-labs.mjs', ...args]);

test('traz os 12 laboratórios, com desafios, frases montadas e onde cada texto está', () => {
  cx.apagar(FICHA);
  const r = rodar();
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /12 laboratórios, \d+ textos/);
  const f = cx.ler(FICHA);
  assert.equal([...f.matchAll(/^## (?!Partes comuns|Mensagem)/gm)].length, 12);
  assert.ok(f.includes('Deixe a pizza em 75%.'));
  assert.ok(f.includes('[…] é 75%: três quartos da pizza.'), 'o trecho variável vira […]');
  assert.ok(f.includes('[maior \\| menor]'), 'as duas opções de uma frase aparecem juntas');
  assert.ok(f.includes('Cortar cada fatia ao meio'), 'texto de botão dentro do HTML');
  assert.match(f, /\| pizza\.js:\d+ \|/);
  assert.ok(!/lab-passo|var\(--|<span|<\/b>/.test(f.split('## Pizza das frações')[1]), 'sem código na ficha');
});

test('comentário e expressão regular não entram como texto', () => {
  cx.trocar(PIZZA, 'export const MINIMO = 2;', "// Frase só de comentário 'aqui'\n/* outra 'frase de bloco' */\nconst semAspas = /'não é texto'/;\nexport const MINIMO = 2;");
  assert.equal(rodar('--substituir').status, 0);
  const f = cx.ler(FICHA);
  for (const fora of ['só de comentário', 'frase de bloco', 'não é texto']) assert.ok(!f.includes(fora), fora);
});

test('ficha que já existe não é apagada sem --substituir', () => {
  cx.escrever(FICHA, 'anotações do professor');
  const r = rodar();
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /já existe/);
  assert.equal(cx.ler(FICHA), 'anotações do professor');
});

test('defeito plantado: laboratório novo sem arquivos na lista da ferramenta derruba o comando', () => {
  cx.trocar('app-matematica-9ano/js/ui/labs-jogos.js', "{ id: 'pizza',", "{ id: 'novo',");
  const r = rodar('--substituir');
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /ERRO: .*novo/);
});
