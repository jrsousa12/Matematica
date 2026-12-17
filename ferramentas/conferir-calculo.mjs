// Motor de calculo: confere se a resposta marcada como correta bate com a conta do enunciado.
// Uso: node ferramentas/conferir-calculo.mjs [--2027] [--detalhe]   (imprime OK / AVISO / FALHA)
// Sem --2027: as 150 questoes antigas (app-matematica-9ano/js/data/). Com --2027: a pasta conteudo-2027/ (leitor unico).
// A conta de cada questao vem do resolvedor automatico ou de calculo/solucoes.mjs (a regra por questao fica em calculo/conferir-questao.mjs).
import { readFileSync, readdirSync } from 'node:fs';
import { conferirPorConta } from './calculo/conferir-questao.mjs';
import { lerConteudo } from './conteudo/leitor.mjs';

const novo = process.argv.includes('--2027');
const detalhe = process.argv.includes('--detalhe');
const dir = 'app-matematica-9ano/js/data/';
const questoes = novo ? lerConteudo().questoes.filter((q) => q.ativa !== false)
  : readdirSync(dir).filter((f) => /^questoes-lote.*\.json$/.test(f)).sort().flatMap((f) => JSON.parse(readFileSync(dir + f, 'utf8')));

const cont = { auto: 0, manual: 0, lida: 0, vf: 0, pendente: [], repetidas: [], falhas: 0 };
const falha = (q, msg) => { cont.falhas++; console.log(`FALHA ${q.id}: ${msg}`); };
questoes.forEach((q) => conferirPorConta(q, { cont, falha, detalhe }));

if (cont.repetidas.length) console.log(`AVISO ${cont.repetidas.length} com duas alternativas de mesmo valor (ok so se a pergunta for sobre a forma): ${cont.repetidas.join(' ')}`);
const letras = { A: 0, B: 0, C: 0, D: 0 };
questoes.filter((q) => letras[q.correta] !== undefined).forEach((q) => { letras[q.correta]++; });
const n = questoes.length, onde = novo ? ' no formato 2027' : '';
console.log(`${cont.falhas ? 'FALHA' : 'OK   '} ${cont.auto} conferidas pelo resolvedor automatico, ${cont.manual} por solucao escrita, ${cont.lida} por leitura (de ${n}${onde})`);
if (cont.vf) console.log(`OK    ${cont.vf} de verdadeiro ou falso (sem conta: conferir pela explicacao)`);
if (cont.semConta) console.log(`OK    ${cont.semConta} de analise do erro, ordenar ou ligar pares (sem conta: conferir pela explicacao)`);
if (cont.pendente.length) console.log(`AVISO ${cont.pendente.length} sem conferencia por conta (conferir a mao): ${cont.pendente.join(' ')}`);
console.log(`OK    gabarito por letra: A ${letras.A}, B ${letras.B}, C ${letras.C}, D ${letras.D}`);
process.exitCode = cont.falhas ? 1 : 0; // sem process.exit: ele pode cortar o fim da saída quando outro programa a lê
