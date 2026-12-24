// Regras da 9A2.1 (proporcionalidade direta e inversa, regra de três): a primeira frase ("6 picolés custam R$ 15,00") vira uma
// tabela de duas colunas. Nas perguntas, a tabela ganha uma segunda linha com o valor pedido e um "?" na outra coluna; nas
// afirmações de verdadeiro ou falso, só a linha dada (a conclusão continua no texto). Só as questões "9A2.1_qNNN".
import { frases, candidatas } from './util.mjs';

const N = String.raw`(\d[\d.,]*)`;
const R = String.raw`(R\$ ?\d[\d.]*(?:,\d+)?)`;
// Cada família: regex da primeira frase (grupos na ordem coluna A, coluna B), nomes das colunas, frase de abertura e
// ladoA = como reconhecer, depois do número pedido, que ele pertence à coluna A (senão é da coluna B).
const FAMILIAS = [
  { re: new RegExp(`^(?:Numa sorveteria, )?${N} (picolés|cadernos)(?: iguais)? custam ${R}\\.$`), colunas: (m) => [m[2][0].toUpperCase() + m.at(2).slice(1), 'Preço'],
    valores: (m) => [m[1], m[3]], abre: (m) => `A tabela relaciona o número de ${m[2]} ao preço.`, ladoA: /^\s*(desses )?(picol|caderno)/ },
  { re: new RegExp(`^Com ${N} litros de gasolina, um carro percorre ${N} km\\.$`), colunas: () => ['Gasolina (L)', 'Distância (km)'], valores: (m) => [m[1], m[2]],
    abre: () => 'A tabela relaciona a gasolina gasta por um carro à distância que ele percorre.', ladoA: /^\s*litro/ },
  { re: new RegExp(`^Para fazer ${N} bolos iguais, uma confeiteira usa ${N} ovos\\.$`), colunas: () => ['Bolos', 'Ovos'], valores: (m) => [m[1], m[2]],
    abre: () => 'A tabela relaciona o número de bolos à quantidade de ovos que a confeiteira usa.', ladoA: /^\s*bolo/ },
  { re: new RegExp(`^Uma máquina produz ${N} peças em ${N} horas\\.$`), colunas: () => ['Tempo (h)', 'Peças'], valores: (m) => [m[2], m[1]],
    abre: () => 'A tabela relaciona o tempo de funcionamento de uma máquina ao número de peças produzidas.', ladoA: /^\s*hora/ },
  { re: new RegExp(`^Uma torneira enche ${N} baldes(?: iguais)? em ${N} minutos\\.$`), colunas: () => ['Baldes', 'Tempo (min)'], valores: (m) => [m[1], m[2]],
    abre: () => 'A tabela relaciona o número de baldes ao tempo que a torneira leva para enchê-los.', ladoA: /^\s*balde/ },
  { re: new RegExp(`^${N} pedreiros constroem um muro em ${N} dias\\.$`), colunas: () => ['Pedreiros', 'Dias'], valores: (m) => [m[1], m[2]],
    abre: () => 'A tabela relaciona o número de pedreiros ao tempo que eles levam para construir um muro.', ladoA: /^\s*pedreiro/ },
  { re: new RegExp(`^${N} pintores pintam uma escola em ${N} dias\\.$`), colunas: () => ['Pintores', 'Dias'], valores: (m) => [m[1], m[2]],
    abre: () => 'A tabela relaciona o número de pintores ao tempo que eles levam para pintar uma escola.', ladoA: /^\s*pintor/ },
  { re: new RegExp(`^${N} máquinas iguais fazem um serviço em ${N} horas\\.$`), colunas: () => ['Máquinas', 'Tempo (h)'], valores: (m) => [m[1], m[2]],
    abre: () => 'A tabela relaciona o número de máquinas ao tempo que elas levam para fazer um serviço.', ladoA: /^\s*máquina/ },
  { re: new RegExp(`^Um (ônibus|carro) a ${N} km/h faz um(?:a)? (viagem|percurso) em ${N} horas\\.$`), colunas: () => ['Velocidade (km/h)', 'Tempo (h)'], valores: (m) => [m[2], m[4]],
    abre: (m) => `A tabela relaciona a velocidade ao tempo de ${m[3] === 'viagem' ? 'uma viagem' : 'um percurso'}.`, ladoA: /^\s*km\/h/ },
  { re: new RegExp(`^Para (?:um almoço de|fazer sushi para) ${N} pessoas, usam-se ${N} kg de arroz\\.$`), colunas: () => ['Pessoas', 'Arroz (kg)'], valores: (m) => [m[1], m[2]],
    abre: () => 'A tabela relaciona o número de pessoas à quantidade de arroz usada.', ladoA: /^\s*pessoa/ },
];

function ajustar(q) {
  const [aberta, ...resto] = frases(q.enunciado);
  const setup = aberta.replace(/<[^>]+>/g, '');   // as 15 primeiras trazem <strong> nos dados
  if (!resto.length) return null;
  for (const f of FAMILIAS) {
    const m = setup.match(f.re);
    if (!m) continue;
    const [a, b] = f.valores(m), [ca, cb] = f.colunas(m);
    const linhas = [[a, b]];
    if (q.tipo !== 'verdadeiro_falso') {   // pergunta: a segunda linha leva o valor pedido (o primeiro número da pergunta) e um "?"
      const p = resto.join(' ').match(/(\d[\d.,]*)(.{0,22})/);
      if (!p) return null;
      linhas.push(f.ladoA.test(p[2]) ? [p[1], '?'] : ['?', p[1]]);
    }
    const [primeira, ...demais] = resto;   // "Então ..." da conclusão passa a "Com esses valores, ..." (a frase de abertura já veio antes)
    return {
      enunciado: [f.abre(m), primeira.replace(/^Então,? /, 'Com esses valores, '), ...demais].join(' '),
      figura: { molde: 'tabela', dados: { cabecalho: [ca, cb], linhas }, descricao: `Tabela com ${ca.toLowerCase()} e ${cb.toLowerCase()}: ${linhas.map((l) => `${l[0]} e ${l[1]}`).join('; ')}.` },
    };
  }
  return null;
}

export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of candidatas(questoes, '9A2.1')) {
    const r = ajustar(q);
    if (r) ajustes.push({ id: q.id, ...r }); else sem.push(q.id);
  }
  return { ajustes, sem };
}
