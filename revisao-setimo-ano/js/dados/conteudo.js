// Conteúdo da revisão (texto do professor-autor, em HTML simples). Um item por tema.
// fr(a, b) desenha a fração a/b empilhada.

const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;

export const TEMAS = [
  {
    id: 'regra',
    cor: 'var(--s1)',
    titulo: 'Regra de três simples',
    resumo: 'Grandezas diretamente e inversamente proporcionais e como achar o valor que falta.',
    html: `
<h2>O que é uma proporção</h2>
<p>Uma <strong>proporção</strong> é uma igualdade entre duas razões. Em toda proporção, o produto dos extremos é igual ao produto dos meios:</p>
<div class="conta"><p>${fr('a', 'b')} = ${fr('c', 'd')} &nbsp;→&nbsp; a · d = b · c</p></div>
<p>A <strong>regra de três simples</strong> usa essa propriedade: conhecemos três números e encontramos o quarto, que chamamos de <strong>x</strong>.</p>

<h2>Grandezas diretamente proporcionais</h2>
<p>Quando uma grandeza <strong>dobra</strong>, a outra também <strong>dobra</strong>; quando uma cai pela metade, a outra também cai pela metade.</p>
<p><strong>Exemplo.</strong> Um carro percorre 12 km com 1 litro de gasolina. Quantos quilômetros percorre com 3 litros?</p>
<table class="tabela"><tr><th>Gasolina (L)</th><th>Distância (km)</th></tr><tr><td>1</td><td>12</td></tr><tr><td>3</td><td>x</td></tr></table>
<div class="conta">
  <p>${fr(1, 3)} = ${fr(12, 'x')} &nbsp;(lemos: "1 está para 3 assim como 12 está para x")</p>
  <p>1 · x = 12 · 3 &nbsp;→&nbsp; x = 36</p>
</div>
<p>O carro percorre <strong>36 km</strong> com 3 litros.</p>

<h2>Grandezas inversamente proporcionais</h2>
<p>Quando uma grandeza <strong>dobra</strong>, a outra cai pela <strong>metade</strong>. Exemplo clássico: velocidade e tempo no mesmo trajeto.</p>
<p><strong>Exemplo.</strong> Uma pessoa faz um trajeto em 35 minutos a 60 km/h. Quanto tempo levaria a 30 km/h?</p>
<table class="tabela"><tr><th>Velocidade (km/h)</th><th>Tempo (min)</th></tr><tr><td>60</td><td>35</td></tr><tr><td>30</td><td>x</td></tr></table>
<p>Como as grandezas são inversas, <strong>invertemos uma das razões</strong> antes de multiplicar cruzado:</p>
<div class="conta">
  <p>${fr(60, 30)} = ${fr('x', 35)}</p>
  <p>30 · x = 60 · 35 &nbsp;→&nbsp; 30 · x = 2 100 &nbsp;→&nbsp; x = 70</p>
</div>
<p>A pessoa levaria <strong>70 minutos</strong>: a velocidade caiu pela metade e o tempo dobrou.</p>

<div class="destaque destaque--atencao">
  <p><strong>Passo a passo</strong></p>
  <p>1. Monte a tabela com as duas grandezas.</p>
  <p>2. Pergunte: se uma aumenta, a outra aumenta (direta) ou diminui (inversa)?</p>
  <p>3. Se for inversa, inverta uma das razões.</p>
  <p>4. Multiplique cruzado e resolva a equação.</p>
</div>`
  },
  {
    id: 'juros',
    cor: 'var(--s2)',
    titulo: 'Juros simples',
    resumo: 'Capital, taxa, tempo, juros e montante. Compras à vista e a prazo.',
    html: `
<h2>À vista ou a prazo</h2>
<p>Quando pagamos <strong>à vista</strong>, pagamos o valor total no momento da compra. Quando pagamos <strong>a prazo</strong>, em parcelas, geralmente há um valor a mais, chamado <strong>juro</strong>.</p>
<p><strong>Exemplo.</strong> Um celular custa R$&nbsp;500,00 à vista ou 10 parcelas de R$&nbsp;55,00.</p>
<div class="conta">
  <p>A prazo: 10 · R$&nbsp;55,00 = R$&nbsp;550,00</p>
  <p>Juros: R$&nbsp;550,00 − R$&nbsp;500,00 = R$&nbsp;50,00</p>
  <p>Taxa: ${fr(50, 500)} = ${fr(10, 100)} = 10% a mais sobre o preço à vista</p>
</div>

<div class="destaque">
  <p><strong>Juro</strong> é o valor pago pelo uso de uma quantia emprestada ou investida por certo tempo.</p>
  <p><strong>Capital (C)</strong> é o valor inicial. <strong>Taxa (i)</strong> é a porcentagem cobrada por período. <strong>Tempo (t)</strong> é o número de períodos.</p>
  <p><strong>Montante (M)</strong> é o capital somado aos juros: M = C + J.</p>
</div>

<h2>Juros simples</h2>
<p>No <strong>juro simples</strong>, a taxa é sempre calculada sobre o <strong>capital inicial</strong>. Por isso, os juros de cada mês são sempre iguais.</p>
<div class="conta"><p><strong>J = C · i · t</strong> &nbsp;(com a taxa escrita como fração ou decimal)</p></div>
<p><strong>Exemplo.</strong> R$&nbsp;1.200,00 aplicados a 5% ao mês, durante 4 meses.</p>
<table class="tabela">
  <tr><th>Mês</th><th>Juros do mês</th><th>Total acumulado</th></tr>
  <tr><td>1</td><td>R$&nbsp;60</td><td>R$&nbsp;1.260</td></tr>
  <tr><td>2</td><td>R$&nbsp;60</td><td>R$&nbsp;1.320</td></tr>
  <tr><td>3</td><td>R$&nbsp;60</td><td>R$&nbsp;1.380</td></tr>
  <tr><td>4</td><td>R$&nbsp;60</td><td>R$&nbsp;1.440</td></tr>
</table>
<div class="conta">
  <p>J = 1 200 · ${fr(5, 100)} · 4 = 60 · 4 = R$&nbsp;240,00</p>
  <p>M = 1 200 + 240 = R$&nbsp;1.440,00</p>
</div>

<div class="destaque destaque--atencao">
  <p><strong>Cuidado</strong></p>
  <p>A taxa e o tempo precisam estar na mesma unidade: taxa ao mês com tempo em meses.</p>
  <p>Juros não é o mesmo que montante. Juros é só o valor a mais; montante é o total.</p>
</div>`
  },
  {
    id: 'prob',
    cor: 'var(--s3)',
    titulo: 'Espaço amostral e probabilidade',
    resumo: 'Resultados possíveis de um experimento e a chance de um evento acontecer.',
    html: `
<h2>Experimento aleatório e espaço amostral</h2>
<p>Um <strong>experimento aleatório</strong> é aquele cujo resultado não dá para prever, como lançar um dado ou uma moeda.</p>
<p>O conjunto de todos os resultados possíveis é o <strong>espaço amostral</strong>.</p>
<div class="conta">
  <p>Dado: {1, 2, 3, 4, 5, 6} &nbsp;→ 6 resultados possíveis</p>
  <p>Moeda: {cara, coroa} &nbsp;→ 2 resultados possíveis</p>
</div>

<h2>Probabilidade</h2>
<p>Se todos os resultados têm a mesma chance de acontecer, a probabilidade de um evento é:</p>
<div class="destaque"><p>Probabilidade = ${fr('número de resultados favoráveis', 'número de resultados possíveis')}</p></div>
<p><strong>Exemplo.</strong> Qual a probabilidade de sair um número par ao lançar um dado?</p>
<div class="conta">
  <p>Possíveis: 6 (1, 2, 3, 4, 5 e 6). Favoráveis: 3 (2, 4 e 6).</p>
  <p>p = ${fr(3, 6)} = ${fr(1, 2)} = 0,5 = 50%</p>
</div>
<p>A mesma probabilidade pode ser escrita como <strong>fração</strong>, <strong>decimal</strong> ou <strong>porcentagem</strong>.</p>

<h2>Evento certo e evento impossível</h2>
<p>A probabilidade é sempre um número de 0 a 1 (de 0% a 100%).</p>
<div class="conta">
  <p>Sair 7 em um dado comum: impossível → p = 0 (0%)</p>
  <p>Sair um número menor que 7 em um dado comum: certo → p = 1 (100%)</p>
</div>

<div class="destaque destaque--atencao">
  <p><strong>Dica</strong></p>
  <p>Antes de calcular, escreva o espaço amostral inteiro e marque os resultados favoráveis.</p>
  <p>Com duas moedas, o espaço amostral tem 4 resultados: (cara, cara), (cara, coroa), (coroa, cara) e (coroa, coroa).</p>
</div>`
  }
];
