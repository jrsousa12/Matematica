// Ponta a ponta dos laboratórios de contas: Loja da porcentagem e Mercadinho (L2), Equação e Medidas (L3).
// Uso: servidor na porta 8080 e  node tests/e2e-labs-contas.mjs [--fotos]  (fotos em ferramentas/saida/fotos-labs/)
import { comecarLabs } from './auxiliar-labs.mjs';

const L = await comecarLabs('Lab Contas');
const { ok, page, texto, foto, frase, passo, valor, escolher } = L;
const valores = () => texto('.lab-valores');

// Loja da porcentagem
await L.abrir('porcentagem');
ok(/R\$ 20/.test(await valores()) && /R\$ 80/.test(await valores()), 'porcentagem: 20% de R$ 100 são R$ 20; paga R$ 80');
ok(await page.locator('#lab-licao').count() === 1, 'porcentagem: caminho para a lição');
const taxas = [];
await L.arrastar('#lab-palco svg', [[250, 69], [200, 69], [120, 69], [60, 69], [5, 69], [-30, 69]], async () => taxas.push(await valor('taxa')));
ok(taxas[0] === '20%' && taxas.at(-1) === '100%' && new Set(taxas).size >= 5, `porcentagem: a faixa segue o dedo de ponta a ponta (${taxas})`);
ok(/de graça/.test(await frase()) && await page.isDisabled('[data-passo="taxa+"]'), 'porcentagem: 100% é de graça e o + desliga');
await passo('taxa', -10); await foto('porcentagem-explorar');
await escolher('tipo', 'acrescimo'); await passo('preco', 10);
ok(/50% de R\$ 200 são R\$ 100\. Somar 50% é pagar 150%/.test(await frase()), 'porcentagem: acréscimo mostra a conta');
await foto('porcentagem-acrescimo');
await escolher('tipo', 'juros');
ok(await valor('taxa') === '10%' && await page.isVisible('[data-linha=meses]'), 'porcentagem: juros traz os meses e a taxa cabe no limite');
await L.arrastar('#lab-palco svg', [[160, 69], [230, 69]]);
ok(Number(await valor('meses')) > 4 && /de juros/.test(await frase()), 'porcentagem: nos juros o arrasto muda os meses');
await foto('porcentagem-juros');
await escolher('tipo', 'juros');
await L.desafios('porcentagem', [
  { errado: /sai por R\$ 72/, fazer: () => passo('taxa', 3), certo: /25%/ },
  { errado: /em reais, não em porcentagem/, fazer: () => passo('taxa', -3), certo: /15%/ },
  { errado: /somam R\$ 10/, fazer: () => passo('meses', 5), certo: /6 meses/ }
]);
await L.estreito('porcentagem');

// Mercadinho
await L.abrir('mercadinho');
ok(/R\$ 26/.test(await valores()) && /R\$ 34/.test(await valores()), 'mercadinho: gasto e sobra');
await passo('3', 2);
ok(/Passou\s+R\$ 10/.test(await valores()) && /Passou R\$ 10 do orçamento/.test(await frase()), 'mercadinho: avisa quando passa');
await foto('mercadinho-passou');
await escolher('orcamento', '100'); await passo('3', -1);
ok(/100 − 48 = 52/.test(await frase()), 'mercadinho: outro orçamento refaz a conta');
await foto('mercadinho-explorar');
await L.desafios('mercadinho', [
  { errado: /0 cadernos/, fazer: async () => { await passo('0', 2); await passo('1', 6); }, certo: /6 lápis/ },
  { errado: /Carrinho vazio/, fazer: async () => { await passo('0'); await passo('1', 2); await passo('2', 3); }, certo: /= 50/ },
  { errado: /montar mais/, fazer: async () => { await passo('1', 5); await passo('2', 5); }, certo: /5 kits/ }
]);
await L.estreito('mercadinho');

// Equação: a operação vale para os dois lados; o aluno escolhe o caminho e pode voltar
await L.abrir('equacao');
const conta = () => texto('.lab-conta');
const op = async (nome, n) => { for (let v = Number(await valor('n')); v !== n; v = Number(await valor('n'))) await passo('n', v < n ? 1 : -1); await page.click(`[data-op="${nome}"]`); };
await op('-', 3);
ok(await conta() === '2x + 3 = 11' && /nenhum termo sumiu/.test(await frase()), 'equação: passo que não ajuda também vale e é explicado');
await op('-', 3);
ok(await conta() === '2x = 8' && /mais perto/.test(await frase()) && await page.locator('.lab-passos li').count() === 2, 'equação: o termo some e o caminho fica escrito');
await foto('equacao-explorar');
await page.click('#lab-desfazer');
ok(await conta() === '2x + 3 = 11' && /Voltou para/.test(await frase()), 'equação: desfazer');
ok(await page.isDisabled('[data-op="/"]'), 'equação: dividir só quando dá inteiro');
await op('-', 3); await op('/', 2);
ok(await conta() === 'x = 4' && /Pronto: x = 4/.test(await frase()), 'equação: resolvida');
for (let i = 0; i < 3; i++) await page.click('#lab-outra');
ok(await conta() === '5x − 3 = 3x + 7' && await page.locator('.lab-passos li').count() === 0, 'equação: outra equação recomeça o caminho');
await op('-x', 11); await foto('equacao-negativo');
await L.desafios('equacao', [
  { errado: /\+ 5 ainda está junto/, fazer: async () => { await op('-', 5); await op('/', 3); }, certo: /x = 5\./ },
  { errado: /x dos dois lados/, fazer: async () => { await op('-x', 2); await op('-', 3); await op('/', 3); }, certo: /x = 4\./ },
  { errado: /x dos dois lados/, fazer: async () => { await op('+', 7); await op('-x', 2); await op('/', 2); }, certo: /x = 6\./ }
]);
await L.estreito('equacao');

// Medidas: digitar vários algarismos, trocar unidade pelos botões e pela escada
await L.abrir('medidas');
const saida = () => texto('.lab-saida');
await page.click('#lab-numero'); await page.keyboard.press('End'); await page.keyboard.type('789');
ok(await page.inputValue('#lab-numero') === '2,4789' && /= 2\.478,9 m/.test(await saida()), 'medidas: digitar vários algarismos sem perder o lugar');
ok(/2,4789 × 10³ m/.test(await saida()) && /cabem mais, então multiplica por 1\.000/.test(await frase()), 'medidas: notação científica e o porquê da conta');
await page.fill('#lab-numero', 'abc');
ok(await saida() === '' && /Digite um número/.test(await frase()), 'medidas: letra não vira conta');
await page.fill('#lab-numero', '150'); await escolher('de', '2');
ok(/= 1,5 m/.test(await saida()) && /cabem menos/.test(await frase()), 'medidas: 150 cm são 1,5 m');
await page.click('[data-degrau="3"]');
ok(/= 1\.500 mm/.test(await saida()), 'medidas: tocar no degrau troca o destino');
await foto('medidas-explorar');
await page.click('[data-degrau="2"]');
ok(/não muda/.test(await frase()) && /mesma unidade/.test(await saida()), 'medidas: mesma unidade');
await page.selectOption('#lab-grandeza', 'tempo'); await page.fill('#lab-numero', '1,5');
ok(/= 90 min/.test(await saida()), 'medidas: 1,5 h são 90 min');
const digitar = (v) => () => page.fill('#lab-numero', v);
await L.desafios('medidas', [
  { errado: /Digite a resposta/, fazer: digitar('3.500'), certo: /3\.500 m/ },
  { errado: /Digite a resposta/, fazer: digitar('0,75'), certo: /0,75 L/ },
  { errado: /Digite a resposta/, fazer: digitar('20000'), certo: /20\.000 cm²/ }
]);
await page.click('[data-faz=refazer]'); await page.fill('#lab-numero', '350');
ok(/Quantos metros há em 1 km\?/.test(await L.conferir()), 'medidas: o erro comum ganha explicação própria');
await L.estreito('medidas');

await L.fim();
