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

await L.fim();
