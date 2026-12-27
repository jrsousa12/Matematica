// Ponta a ponta dos laboratórios de dados e acaso (L4): Espaço amostral, Simulador de sorte e Barras.
// Uso: servidor na porta 8080 e  node tests/e2e-labs-dados.mjs [--fotos]  (fotos em ferramentas/saida/fotos-labs/)
import { comecarLabs } from './auxiliar-labs.mjs';

const L = await comecarLabs('Lab Dados');
const { ok, page, texto, foto, frase, passo, valor, escolher } = L;
const valores = () => texto('.lab-valores');
const marcar = async (...nomes) => { for (const n of nomes) await page.click(`[data-resultado][aria-label="${n}"]`); };

// Espaço amostral
await L.abrir('espaco');
ok(await page.getAttribute('#lab-licao', 'href') === '#/licao/9E2.4_l02', 'espaço amostral: abre a lição do espaço amostral, não a primeira da habilidade');
await marcar('cara e cara', 'cara e coroa', 'cara e coroa');
ok(/1\/4 = 25%/.test(await valores()) && await page.locator('[data-resultado][aria-pressed=true]').count() === 1, 'espaço amostral: marcar e desmarcar');
await escolher('experimento', 'dado'); await marcar('2', '4', '6');
ok(/3\/6 = 1\/2 = 50%/.test(await valores()) && /3 favoráveis em 6/.test(await frase()), 'espaço amostral: número par no dado');
await foto('espaco-dado');
await escolher('experimento', 'dados');
ok(await page.locator('[data-resultado]').count() === 36 && /36 resultados/.test(await frase()), 'espaço amostral: 2 dados, 36 resultados');
await marcar('1 e 1'); await foto('espaco-dados');
await escolher('experimento', 'moedadado'); await foto('espaco-moeda-dado');
await L.desafios('espaco', [
  { errado: /Toque nos resultados/, fazer: () => marcar('cara e cara', 'cara e coroa', 'coroa e cara'), certo: /3\/4 = 75%/ },
  { errado: /Toque nos resultados/, fazer: () => marcar('cara e 2', 'cara e 4', 'cara e 6'), certo: /1\/4 = 25%/ },
  { errado: /Toque nos resultados/, fazer: () => marcar('2 e 6', '3 e 5', '4 e 4', '5 e 3', '6 e 2'), certo: /5\/36/ }
]);
await L.estreito('espaco');
await L.aba('explorar'); await page.setViewportSize({ width: 320, height: 640 }); await escolher('experimento', 'dados');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('[data-resultado]').offsetWidth >= 36), 'espaço amostral: os 36 resultados cabem em 320 px, do tamanho do dedo');
await foto('espaco-320-dados'); await page.setViewportSize({ width: 390, height: 800 });

// Simulador de sorte
const lancar = async (k, vezes = 1) => { for (let i = 0; i < vezes; i++) await page.click(`[data-lancar="${k}"]`); };
await L.abrir('sorte');
await lancar(1);
ok(/ de 1\n/.test(await valores()) && /poucos lançamentos/.test(await frase()), 'sorte: um lançamento');
await lancar(10); await lancar(100, 3);
ok(/ de 311/.test(await valores()) && await page.locator('#lab-palco polyline').getAttribute('points') !== '', 'sorte: 1 + 10 + 300 lançamentos e a linha desenhada');
await foto('sorte-explorar');
await page.click('#lab-zerar'); ok(/0 de 0/.test(await valores()), 'sorte: zerar');
await escolher('objeto', 'dado'); ok(/sair o 6 é 1\/6/.test(await frase()), 'sorte: o dado mostra 1/6');
await lancar(100, 50);
ok(await page.isDisabled('[data-lancar="1"]') && /de 5\.000/.test(await valores()), 'sorte: para em 5.000');
await foto('sorte-dado');
// O acaso é de verdade: lança até a frequência entrar na faixa
const ate = (minimo, alvo, folga) => async () => {
  for (let i = 0; i < 50; i++) {
    await lancar(100);
    const [certos, vezes] = (await valores()).replace(/\./g, '').match(/(\d+) de (\d+)/).slice(1).map(Number);
    if (vezes >= minimo && Math.abs((certos * 100) / vezes - alvo) <= folga) return;
  }
};
await L.desafios('sorte', [
  { errado: /Foram 0 lançamentos/, fazer: ate(100, 50, 5), certo: /perto dos 50%/ },
  { errado: /é pouco/, fazer: () => passo('palpite', 2), certo: /60 ÷ 6 = 10/ },
  { errado: /Foram 0 lançamentos/, fazer: ate(300, 100 / 6, 3), certo: /1\/6/ }
]);
await L.estreito('sorte');

// Barras: arrastar uma barra de ponta a ponta, sem que as outras mudem
await L.abrir('barras');
const barras = () => page.getAttribute('#lab-palco svg', 'aria-label');
ok(/Média\s+6\s+Mediana\s+7\s+Moda\s+7/.test(await valores()), 'barras: média 6, mediana 7 e moda 7');
await L.arrastar('#lab-palco svg', [[160, 250], [160, 200]]);
ok(/4, 7, 3, 9, 7$/.test(await barras()), 'barras: tocar na reta numérica não mexe nas barras');
const vistos = [];
await L.arrastar('#lab-palco svg', [[100, 67], [100, 100], [130, 130], [200, 172], [100, 190], [100, 60], [100, 5]], async () => vistos.push(await valor('v')));
ok(vistos.includes('0') && vistos.at(-1) === '10' && /4, 10, 3, 9, 7$/.test(await barras()), `barras: a 2ª barra vai de ponta a ponta, só ela (${vistos})`);
ok(await page.getAttribute('[data-escolha=qual] [data-opcao="1"]', 'aria-pressed') === 'true' && /33 ÷ 5 = 6,6/.test(await frase()), 'barras: a barra tocada fica escolhida e a conta aparece');
await escolher('qual', '2'); await passo('v', -3);
ok(/4, 10, 0, 9, 7$/.test(await barras()) && await page.isDisabled('[data-passo="v-"]'), 'barras: botões − e + na barra escolhida, até o 0');
await foto('barras-explorar');
const por = async (...alvo) => { for (const [i, v] of alvo.entries()) { await escolher('qual', i); const a = Number(await valor('v')); if (v !== a) await passo('v', v - a); } };
await L.desafios('barras', [
  { errado: /soma é 25/, fazer: () => por(6, 7, 6, 9, 2), certo: /soma 5 × 6 = 30/ },
  { errado: /do meio é 4/, fazer: () => por(2, 3, 5, 8, 9), certo: /puxam a média para 5,4/ },
  { errado: /não há/, fazer: () => por(8, 8, 7, 4, 3), certo: /3, 4, 7, 8, 8/ }
]);
await L.estreito('barras');

await L.fim();
