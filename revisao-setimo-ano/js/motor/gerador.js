// Gera as perguntas do Desafio relâmpago com números sorteados.
// Cada pergunta: { tema, texto, opcoes: [4 textos], correta: texto, explicacao: texto }. Função pura.

import { embaralhar, sortear, reais } from './util.js';

// Completa até 4 opções diferentes, somando passos à resposta quando faltar distrator.
function opcoesNumericas(certa, distratores, formatar, rand) {
  const usados = new Set([certa]);
  const lista = [certa];
  for (const d of distratores) {
    if (lista.length === 4) break;
    if (d > 0 && !usados.has(d)) { usados.add(d); lista.push(d); }
  }
  for (let passo = 1; lista.length < 4; passo++) {
    const d = certa + passo;
    if (!usados.has(d)) { usados.add(d); lista.push(d); }
  }
  return { opcoes: embaralhar(lista.map(formatar), rand), correta: formatar(certa) };
}

function direta(rand) {
  const preco = sortear(2, 9, rand);
  const a = sortear(2, 6, rand);
  let c = sortear(2, 12, rand);
  if (c === a) c += 1;
  const certa = c * preco;
  const texto = `${a} cadernos custam ${reais(a * preco)}. Quanto custam ${c} cadernos iguais?`;
  const explicacao = `Diretas: cada caderno custa ${reais(a * preco)} ÷ ${a} = ${reais(preco)}. Então ${c} · ${reais(preco)} = ${reais(certa)}.`;
  return { tema: 'Regra de três', texto, explicacao, ...opcoesNumericas(certa, [certa + preco, certa - preco, a * preco + c], reais, rand) };
}

function inversa(rand) {
  const pedreiros = sortear(2, 6, rand);
  const dias = sortear(2, 12, rand);
  const total = pedreiros * dias;
  const outros = [];
  for (let p = 1; p <= total; p++) if (total % p === 0 && p !== pedreiros && p <= 12 && total / p <= 36) outros.push(p);
  const novo = outros[sortear(0, outros.length - 1, rand)];
  const certa = total / novo;
  const errada = Math.round((dias * novo) / pedreiros);
  const texto = `${pedreiros} pedreiros fazem um muro em ${dias} dias. Em quantos dias ${novo === 1 ? '1 pedreiro faz' : `${novo} pedreiros fazem`} o mesmo muro?`;
  const fmt = (n) => (n === 1 ? '1 dia' : `${n} dias`);
  const explicacao = `Inversas: mais pedreiros, menos dias. O muro vale ${pedreiros} · ${dias} = ${total} dias de trabalho de 1 pedreiro; ${total} ÷ ${novo} = ${fmt(certa)}.`;
  return { tema: 'Regra de três', texto, explicacao, ...opcoesNumericas(certa, [errada, dias, certa + 2], fmt, rand) };
}

function juros(rand) {
  const capital = sortear(1, 10, rand) * 100;
  const taxa = sortear(1, 10, rand);
  const meses = sortear(2, 6, rand);
  const j = (capital * taxa * meses) / 100;
  const texto = `Juros simples de ${reais(capital)} a ${taxa}% ao mês durante ${meses} meses:`;
  const explicacao = `Por mês: ${taxa}% de ${reais(capital)} = ${reais((capital * taxa) / 100)}. Em ${meses} meses: ${reais((capital * taxa) / 100)} · ${meses} = ${reais(j)}.`;
  return { tema: 'Juros simples', texto, explicacao, ...opcoesNumericas(j, [capital + j, (capital * taxa) / 100, j * 2], reais, rand) };
}

function probabilidade(rand) {
  const verm = sortear(1, 7, rand);
  let azuis = sortear(1, 7, rand);
  if (azuis === verm) azuis += 1;
  const total = verm + azuis;
  const certa = `${verm}/${total}`;
  const lista = embaralhar([certa, `${azuis}/${total}`, `${verm}/${azuis}`, `1/${total}`], rand);
  const texto = `Uma caixa tem ${verm} bolas vermelhas e ${azuis} azuis. Qual a probabilidade de sortear uma vermelha?`;
  const explicacao = `Possíveis: ${verm} + ${azuis} = ${total} bolas. Favoráveis: ${verm} vermelhas. p = ${verm}/${total}.`;
  return { tema: 'Probabilidade', texto, explicacao, opcoes: [...new Set(lista)].length === 4 ? lista : embaralhar([certa, `${azuis}/${total}`, `${verm}/${azuis}`, `${total}/${verm}`], rand), correta: certa };
}

const GERADORES = [direta, inversa, juros, probabilidade];

export function gerarDesafio(rand = Math.random) {
  return GERADORES[sortear(0, GERADORES.length - 1, rand)](rand);
}

export const _geradores = { direta, inversa, juros, probabilidade };
