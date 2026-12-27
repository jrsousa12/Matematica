// Quem é este? (F9.10, laboratório novo na L5): reconhecer o gráfico por um pedaço dele. Figura = { q, l, k, centro }: a função é
// f(x) = q·x² + l·x + k e "centro" é o meio do recorte. p = { figura, zoom, resposta }. Funções puras.

export const TIPOS = [['sobe', 'Reta que sobe'], ['desce', 'Reta que desce'], ['cima', 'Parábola para cima'], ['baixo', 'Parábola para baixo']];
export const JANELAS = [1.5, 3, 5, 8]; // metade do lado do recorte, do mais perto ao mais longe

export const valor = ({ q, l, k }, x) => q * x * x + l * x + k;
export const tipo = ({ q, l }) => (q ? (q > 0 ? 'cima' : 'baixo') : l > 0 ? 'sobe' : 'desce');

const fig = (q, l, k, x) => ({ q, l, k, centro: [x, valor({ q, l, k }, x)] });
export const FIGURAS = [fig(1, 0, -4, 1.5), fig(0, 2, 1, 1), fig(-0.5, 0, 5, -2), fig(0, -0.5, 2, 2), fig(0.5, -2, 0, 0.5), fig(-1, 2, 3, 2)];

export const nomeTipo = (t) => TIPOS.find(([id]) => id === t)[1];
const POR_QUE = {
  sobe: 'Numa reta que sobe, y cresce sempre o mesmo tanto: a é positivo.',
  desce: 'Numa reta que desce, y diminui sempre o mesmo tanto: a é negativo.',
  cima: 'A inclinação muda, então é parábola. Abre para cima: o a de x² é positivo.',
  baixo: 'A inclinação muda, então é parábola. Abre para baixo: o a de x² é negativo.'
};

const reto = (t) => t === 'sobe' || t === 'desce';
export function dica(certo, resposta) {
  if (reto(certo) !== reto(resposta)) return reto(certo) ? 'Olhe a inclinação: ela é igual no pedaço todo.' : 'Compare o começo e o fim do pedaço: a inclinação muda.';
  return reto(certo) ? 'É reta, mas veja da esquerda para a direita: ela sobe ou desce?' : 'É parábola, mas imagine o resto da curva: ela abre para que lado?';
}

export function fraseResposta({ figura, resposta }) {
  const certo = tipo(FIGURAS[figura]);
  return resposta === certo ? `Isso: ${nomeTipo(certo).toLowerCase()}. ${POR_QUE[certo]}` : `Ainda não. ${dica(certo, resposta)}`;
}
export const fraseZoom = (zoom) => (zoom === 0 ? 'De perto, até uma parábola parece quase reta.' : zoom === JANELAS.length - 1 ? 'De longe, dá para ver o gráfico com os eixos.' : 'Mais longe, aparece mais da curva.');

const escolher = 'Toque em uma das opções.';
const recorte = (texto, figura) => {
  const certo = tipo(figura);
  return { texto, figura, opcoes: TIPOS, zoom: 0, comeco: { resposta: '' }, ok: (p) => p.resposta === certo,
    certo: () => POR_QUE[certo], errado: (p) => (p.resposta ? dica(certo, p.resposta) : escolher) };
};

const ERROS_LEI = {
  mais: 'x² + 4 abre para cima e corta o eixo y no 4. Este gráfico abre para que lado?',
  menos: 'x² − 4 abre para cima e corta o eixo y no −4. Veja onde este gráfico corta o eixo y.',
  reta: '−x + 4 não tem x²: o gráfico seria uma reta.'
};
export const DESAFIOS = [
  recorte('Este é um pedaço de um gráfico. Qual gráfico é?', fig(0, -1.5, 1, 0)),
  recorte('E este pedaço: de qual gráfico ele saiu?', fig(-0.5, 0, 3, -1.5)),
  { texto: 'Qual é a lei deste gráfico?', figura: { q: -1, l: 0, k: 4, centro: [0, 0] }, zoom: 2, comeco: { resposta: '' },
    opcoes: [['mais', 'f(x) = x² + 4'], ['certa', 'f(x) = −x² + 4'], ['menos', 'f(x) = x² − 4'], ['reta', 'f(x) = −x + 4']],
    ok: (p) => p.resposta === 'certa',
    certo: () => 'Abre para baixo, então o a é negativo, e corta o eixo y no 4: f(x) = −x² + 4.',
    errado: (p) => ERROS_LEI[p.resposta] ?? escolher }
];
