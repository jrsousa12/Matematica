// Ponta a ponta dos laboratórios de geometria e gráficos: Pitágoras em ordem e Quem é este? (L5), Plano cartesiano,
// Gráfico de função e 2º grau (L6). Uso: servidor na porta 8080 e  node tests/e2e-labs-graficos.mjs [--fotos]
import { comecarLabs } from './auxiliar-labs.mjs';

const L = await comecarLabs('Lab Gráficos');
const { ok, page, texto, foto, frase, passo, valor, escolher } = L;
const conta = () => texto('.lab-conta');

// Pitágoras em ordem: arrastar a ponta, ver a demonstração e ordenar as etapas
await L.abrir('sequencia');
ok(await conta() === 'a = √25 = 5', 'Pitágoras: começa em 3, 4 e 5');
const vistos = [];
await L.arrastar('#lab-palco svg.lab-desenho', [[150, 200], [178, 200], [220, 200], [270, 200], [300, 60]], async () => vistos.push(`${await valor('b')},${await valor('c')}`));
ok(vistos[0] === '4,3' && vistos[1] === '6,3' && vistos.at(-1) === '12,12', `Pitágoras: arrastar muda os catetos sem soltar (${vistos.join(' ')})`);
ok(await page.isDisabled('[data-passo="b+"]') && /cerca de 16,97/.test(await frase()), 'Pitágoras: raiz não exata sai aproximada');
await foto('sequencia-grande');
await passo('b', -6); await passo('c', -4);
ok(await conta() === 'a = √100 = 10' && /raiz é exata/.test(await frase()), 'Pitágoras: 6, 8 e 10');
await foto('sequencia-explorar');
await page.click('#lab-porque');
ok(/4 triângulos são os mesmos/.test(await frase()), 'Pitágoras: a demonstração em figura');
await foto('sequencia-demonstracao');
await page.click('#lab-porque'); ok(await conta() === 'a = √100 = 10', 'Pitágoras: volta ao triângulo de antes');
const etapas = () => page.$$eval('.lab-ordem li span', (l) => l.map((s) => s.textContent.slice(3)));
const ordenar = (certas) => async () => {
  for (const [i, e] of certas.entries()) for (let k = (await etapas()).findIndex((x) => x.startsWith(e)); k > i; k--) await page.click(`[data-mover="${k}"][data-v="-1"]`);
};
await L.desafios('sequencia', [
  { errado: /primeira etapa/, fazer: ordenar(['a² = 6²', 'a² = 36', 'a² = 100', 'a = √']), certo: /a = 10 cm/ },
  { errado: /primeira etapa/, fazer: ordenar(['13²', '169', 'c² =', 'c = √']), certo: /c = 12 cm/ },
  { errado: /primeira etapa/, fazer: ordenar(['Desenhe', 'Ponha', 'No mesmo', 'O que']), certo: /a² = b² \+ c²/ }
]);
await page.click('[data-faz=refazer]'); await page.focus('[data-mover="1"][data-v="-1"]'); await page.keyboard.press('Enter');
ok(await page.evaluate(() => document.activeElement.dataset.mover === '0' && document.activeElement.dataset.v === '1'), 'Pitágoras: pelo teclado, o foco acompanha a etapa');
await L.aba('explorar'); ok(await conta() === 'a = √25 = 5' && /Arraste a ponta/.test(await frase()), 'Pitágoras: dos desafios para o Explorar, com a frase de início');
await L.estreito('sequencia');

// Quem é este?
await L.abrir('queme');
await foto('queme-perto');
await escolher('resposta', 'sobe'); ok(/inclinação muda/.test(await frase()), 'quem é este: a errada ganha dica');
await escolher('resposta', 'cima'); ok(/Isso: parábola para cima/.test(await frase()), 'quem é este: a certa explica');
for (let i = 0; i < 3; i++) await page.click('[data-zoom="1"]');
ok(await page.isDisabled('[data-zoom="1"]') && await page.locator('#lab-palco svg text').count() > 10, 'quem é este: de longe aparecem os eixos com números');
await foto('queme-longe');
await page.click('[data-zoom="-1"]'); await page.click('#lab-outra');
ok(await page.isDisabled('[data-zoom="-1"]') && await page.locator('[aria-pressed=true]').count() === 0, 'quem é este: outro pedaço recomeça de perto');
await L.desafios('queme', [
  { errado: /Toque em uma/, fazer: () => escolher('resposta', 'desce'), certo: /a é negativo/ },
  { errado: /Toque em uma/, fazer: () => escolher('resposta', 'baixo'), certo: /Abre para baixo/ },
  { errado: /Toque em uma/, fazer: () => escolher('resposta', 'certa'), certo: /−x² \+ 4/ }
]);
await L.estreito('queme');

// Plano cartesiano: o dedo pega o ponto mais perto e leva de ponta a ponta
await L.abrir('cartesiano');
const rotulo = () => page.getAttribute('#lab-palco svg.lab-desenho', 'aria-label');
const noPlano = (x, y, meia) => [160 + (x * 304) / (2 * meia), 160 - (y * 304) / (2 * meia)];
ok(/\(−1, −0,5\)/.test(await texto('.lab-valores')) && /Distância\s+5/.test(await texto('.lab-valores')), 'plano: ponto médio e distância de A e B');
await L.arrastar('#lab-palco svg.lab-desenho', [[-3, -2], [-5, 0], [0, 4], [6, 6], [9, 9]].map(([x, y]) => noPlano(x, y, 6.6)));
ok(/A em \(6, 6\) e B em \(1, 1\)/.test(await rotulo()) && await page.isDisabled('[data-passo="x+"]'), 'plano: arrastar leva o A até a borda, sem mexer no B');
await foto('cartesiano-explorar');
await escolher('qual', 'b'); await passo('x', 1); await passo('y', 2);
ok(/B em \(2, 3\)/.test(await rotulo()) && /4² \+ 3² = 25/.test(await frase()), 'plano: os botões movem o ponto escolhido e mostram Pitágoras');
const levarB = (x, y) => async () => { const [, a, b] = (await rotulo()).replace(/−/g, '-').match(/B em \((-?\d+), (-?\d+)\)/).map(Number); if (x !== a) await passo('x', x - a); if (y !== b) await passo('y', y - b); };
await L.desafios('cartesiano', [
  { errado: /espelho no eixo y/, fazer: levarB(3, 2), certo: /só o sinal do x muda/ },
  { errado: /ponto médio é \(−1, 0\)/, fazer: levarB(4, 5), certo: /média das coordenadas/ },
  { errado: /√5/, fazer: () => L.arrastar('#lab-palco svg.lab-desenho', [noPlano(-2, -1, 6.6), noPlano(0, 1, 6.6), noPlano(1, 3, 6.6)]), /* logo depois do erro: o aviso some e o desenho não foge do dedo */ certo: /3 e 4 são os catetos/ }
]);
await L.estreito('cartesiano');

// Gráfico de função
await L.abrir('funcao');
ok(await conta() === 'f(x) = x + 2' && await page.$eval('#lab-palco polyline', (e) => getComputedStyle(e).stroke) !== 'none', 'função: a reta aparece com a lei');
await passo('a', -3); ok(/desce 2/.test(await frase()), 'função: a negativo desce');
await L.arrastar('#lab-palco svg.lab-desenho', [[160, 160], [160, 200], [160, 260], [160, 315]]);
ok(await conta() === 'f(x) = −2x − 5' && /eixo y em −5/.test(await frase()), 'função: arrastar o gráfico muda onde corta o eixo y');
await escolher('tipo', 'parabola');
ok(await conta() === 'f(x) = −2x² − 5x − 3' && /parábola/.test(await frase()), 'função: a parábola ganha o c');
await passo('a', 2); await passo('b', 3);
ok(await conta() === 'f(x) = x² − 2x − 3' && /−1 e 3/.test(await texto('.lab-valores')) && /\(1, −4\)/.test(await texto('.lab-valores')), 'função: raízes e vértice à vista; o a pula o zero');
await foto('funcao-parabola');
await L.desafios('funcao', [
  { errado: /corta o eixo y em 0/, fazer: async () => { await passo('a', -3); await passo('b', 3); }, certo: /−2x \+ 3/ },
  { errado: /devia estar em −1/, fazer: async () => { await passo('a', 2); await passo('b', -2); }, certo: /3x − 1/ },
  { errado: /Raízes agora: 0/, fazer: async () => { await passo('b', -4); await passo('c', 3); }, certo: /\(x − 1\)\(x − 3\)/ }
]);
await L.estreito('funcao');

// 2º grau, no laboratório da equação
await L.abrir('equacao'); await escolher('grau', '2');
ok(await conta() === 'x² − 2x − 3 = 0' && /Arraste as raízes/.test(await frase()), '2º grau: a equação das raízes −1 e 3');
await L.arrastar('#lab-palco svg.lab-desenho', [[-1, 0], [0, 0], [3, 0]].map(([x, y]) => noPlano(x, y, 7)));
ok(await conta() === 'x² − 6x + 9 = 0' && /Δ = 0/.test(await frase()), '2º grau: juntar as raízes dá Δ = 0');
await passo('s', 2); await passo('r', -8);
ok(await conta() === 'x² − 25 = 0' && await page.isDisabled('[data-passo="r-"]') && await page.isDisabled('[data-passo="s+"]'), '2º grau: raízes opostas, sem o termo em x');
await foto('equacao-2-grau');
await page.setViewportSize({ width: 320, height: 640 });
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '2º grau: 320 px sem rolar para o lado');
await page.setViewportSize({ width: 390, height: 800 });
await L.aba('desafios'); await L.aba('explorar'); ok(/Arraste as raízes/.test(await frase()), '2º grau: voltando dos desafios, a frase é a do 2º grau');
await escolher('grau', '1'); ok(/x.* = /.test(await conta()) && await page.isVisible('#lab-outra') && /Escolha um número/.test(await frase()), '2º grau: volta para a balança');

await L.fim();
