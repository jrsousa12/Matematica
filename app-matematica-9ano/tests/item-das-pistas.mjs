// Apoio dos testes do "Qual é?": acha no arquivo o item que está na tela pelas opções E pela pista mostrada.
// Só as opções não bastam: "Moda" e "Amplitude" têm as mesmas quatro (o teste clicava na certa sem querer, de vez em quando).
export function acharItem(itens, rotulos, textoDaPista) {
  const chave = (l) => l.map((x) => x.trim()).sort().join('|');
  return itens.find((i) => chave(i.opcoes) === chave(rotulos) && textoDaPista.includes(i.pistas[0]));
}

export const itemNaTela = async (page, itens) => acharItem(itens,
  await page.locator('[data-opcao]').allTextContents(), await page.locator('[data-pista="1"]').textContent());

// Texto EXATO da certa: com "contém", "7" casaria com "−7" e "24,5" não sobraria errada para clicar.
export const textoExato = (t) => new RegExp(`^\\s*${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
