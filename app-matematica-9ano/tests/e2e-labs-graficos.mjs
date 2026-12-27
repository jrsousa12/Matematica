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
await L.arrastar('#lab-palco svg', [[150, 200], [178, 200], [220, 200], [270, 200], [300, 60]], async () => vistos.push(`${await valor('b')},${await valor('c')}`));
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
await L.aba('explorar'); ok(await conta() === 'a = √25 = 5', 'Pitágoras: dos desafios para o Explorar');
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

await L.fim();
