// Regras da 9N2.3 (porcentagem, descontos e juros simples): quais questões ganham tabela e como o enunciado muda.
// Os dados da primeira frase (capital, taxa, preço...) passam para a tabela; a pergunta fica como estava.
// Só as questões "9N2.3_qNNN": as "b10_*" vêm da migração (AJUSTES de ferramentas/conteudo/migracao.mjs) e não se mexem aqui.
const D = String.raw`R\$ ?(\d[\d.]*(?:,\d+)?)`;
const dinheiro = (v) => `R$ ${v}`;
const frases = (t) => t.split(/(?<=[.?])\s+(?=[A-ZÁÉÍÓÚ(])/);

// Aplicação a juros simples: tabela com o que a primeira frase informa.
function juros(q) {
  const [setup, ...resto] = frases(q.enunciado);
  if (!resto.length || !/juros simples/.test(setup) || !/aplicou|capital de|aplicad|^Uma aplicação/.test(setup)) return null;
  const f = [];
  const ach = (re) => setup.match(re)?.[1];
  const capital = /^Uma aplicação/.test(setup) ? null : ach(new RegExp(`(?:aplicou|capital de|^) ?${D}`));
  if (capital) f.push(['Capital', dinheiro(capital)]);
  const taxa = ach(/juros simples de (\d+(?:,\d+)?)% ao mês/);
  if (taxa) f.push(['Taxa ao mês', `${taxa}%`]);
  const tempo = ach(/(?:por|em|durante) (\d+) m[eê]s/);
  if (tempo) f.push(['Tempo', `${tempo} ${tempo === '1' ? 'mês' : 'meses'}`]);
  const rend = ach(new RegExp(`(?:rendeu|recebeu|rende|rendem) ${D}`));
  if (rend) f.push(['Juros', dinheiro(rend)]);
  if (f.length < 2 || (setup.match(/\d[\d.,]*/g) ?? []).length !== f.length) return null;   // sobrou número fora da tabela: não arrisca
  const nome = setup.match(/^([A-ZÁÉÍÓÚ][a-zçãéíóúâêô]+) aplicou/)?.[1];
  const lead = nome ? `A tabela mostra a aplicação a juros simples de ${nome}.` : 'A tabela mostra uma aplicação a juros simples.';
  return {
    enunciado: [lead, ...resto].join(' '),
    figura: { molde: 'tabela', dados: { titulo: 'Aplicação a juros simples', cabecalho: f.map((x) => x[0]), linhas: [f.map((x) => x[1])] },
      descricao: `Tabela da aplicação a juros simples${nome ? ` de ${nome}` : ''}: ${f.map((x) => `${x[0].toLowerCase()} ${x[1]}`).join(', ')}.` },
  };
}

// "Custa R$ X à vista ou N parcelas de R$ Y" e "à vista ou R$ Y a prazo": tabela com as duas formas de pagar.
function prazo(q) {
  const [setup, ...resto] = frases(q.enunciado);
  const p = setup.match(new RegExp(`^(Um|Uma) ([a-zçãâêôéíóú]+) custa ${D} à vista ou (\\d+) parcelas de ${D}\\.$`));
  const v = setup.match(new RegExp(`^(Um|Uma) ([a-zçãâêôéíóú]+) custa ${D} à vista ou ${D} a prazo\\.$`));
  const m = p ?? v;
  if (!m || !resto.length) return null;
  const [, art, item, vista, a, b] = m;
  const aPrazo = p ? `${a} × ${dinheiro(b)}` : dinheiro(a);
  return {
    enunciado: [`A tabela mostra as duas formas de pagar ${art.toLowerCase()} ${item}.`, ...resto].join(' '),
    figura: { molde: 'tabela', dados: { titulo: `Preço d${art === 'Uma' ? 'a' : 'o'} ${item}`, cabecalho: ['Pagamento', 'Valor'],
      linhas: [['À vista', dinheiro(vista)], ['A prazo', aPrazo]] },
    descricao: `Tabela com as duas formas de pagar ${art.toLowerCase()} ${item}: à vista, ${dinheiro(vista)}; a prazo, ${aPrazo}.` },
  };
}

const tab = (titulo, cabecalho, linhas, descricao) => ({ molde: 'tabela', dados: { titulo, cabecalho, linhas }, descricao });
// Questões de uma frase só ou de preço com desconto: texto e tabela escritos à mão.
const MANUAIS = {
  '9N2.3_q001': { enunciado: 'A etiqueta mostra o preço de uma camiseta e o desconto da promoção. Qual é o novo preço da camiseta?',
    figura: tab('Etiqueta da camiseta', ['Preço antes', 'Desconto'], [['R$ 80,00', '25%']], 'Etiqueta de uma camiseta: preço antes R$ 80,00 e desconto de 25%.') },
  '9N2.3_q052': { enunciado: 'A etiqueta mostra o preço de uma camiseta e o desconto recebido. Qual foi o valor do desconto?',
    figura: tab('Etiqueta da camiseta', ['Preço antes', 'Desconto'], [['R$ 60,00', '10%']], 'Etiqueta de uma camiseta: preço antes R$ 60,00 e desconto de 10%.') },
  '9N2.3_q056': { enunciado: 'A etiqueta mostra o preço de um tênis e o desconto para pagamento à vista. Qual será o valor final pago pelo tênis em reais?',
    figura: tab('Etiqueta do tênis', ['Preço', 'Desconto à vista'], [['R$ 150,00', '20%']], 'Etiqueta de um tênis: preço R$ 150,00 e desconto de 20% para pagamento à vista.') },
  '9N2.3_q057': { enunciado: 'A tabela mostra o aluguel de um imóvel e o reajuste que ele sofreu. Qual passou a ser o novo valor do aluguel?',
    figura: tab('Reajuste do aluguel', ['Aluguel antes', 'Reajuste (aumento)'], [['R$ 800,00', '12%']], 'Tabela do aluguel de um imóvel: antes R$ 800,00, reajuste de 12%.') },
  '9N2.3_q061': { enunciado: 'A tabela mostra o preço de um produto antes e depois do aumento. Qual foi o percentual de aumento?',
    figura: tab('Preço do produto', ['Antes', 'Depois'], [['R$ 80,00', 'R$ 100,00']], 'Tabela com o preço de um produto: antes R$ 80,00, depois R$ 100,00.') },
  '9N2.3_q062': { enunciado: 'A etiqueta mostra o preço de um celular e o aumento que ele teve. Qual é o novo preço do celular em reais?',
    figura: tab('Etiqueta do celular', ['Preço antes', 'Aumento'], [['R$ 1.200,00', '8%']], 'Etiqueta de um celular: preço antes R$ 1.200,00 e aumento de 8%.') },
  '9N2.3_q080': { enunciado: 'A tabela mostra uma aplicação a juros simples. Quanto ela rende de juros?',
    figura: tab('Aplicação a juros simples', ['Capital', 'Taxa ao mês', 'Tempo'], [['R$ 800,00', '3%', '5 meses']], 'Tabela da aplicação a juros simples: capital R$ 800,00, taxa 3% ao mês, tempo 5 meses.') },
  '9N2.3_q084': { enunciado: 'A tabela mostra uma aplicação a juros simples. Em quantos meses ela rende o juro indicado? (resposta em meses)',
    figura: tab('Aplicação a juros simples', ['Capital', 'Taxa ao mês', 'Juros'], [['R$ 400,00', '5%', 'R$ 60,00']], 'Tabela da aplicação a juros simples: capital R$ 400,00, taxa 5% ao mês, juros R$ 60,00.') },
};

// Devolve a lista de ajustes { id, enunciado, figura } e as questões que ficaram sem regra (para o relatório).
export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of questoes.filter((x) => x.ativa && !x.figura && !x.imagem && /^9N2\.3_q\d{3}$/.test(x.id) && ['multipla_escolha', 'numerica', 'verdadeiro_falso'].includes(x.tipo))) {
    const r = MANUAIS[q.id] ?? juros(q) ?? prazo(q);
    if (r) ajustes.push({ id: q.id, ...r }); else sem.push(q.id);
  }
  return { ajustes, sem };
}
