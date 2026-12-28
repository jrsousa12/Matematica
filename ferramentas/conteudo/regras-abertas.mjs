// Regras das atividades abertas (F10.4): pergunta para o aluno escrever, corrigida pelo professor no painel.
// Formato: { id: "9N2.3_a01", habilidade, titulo, enunciado, esperada, criterios: [2 a 4], pronto?: "comentário pronto", contas?: ["200 + 20 = 220"] }.
// "esperada", "criterios" e "pronto" só vão para o painel; "contas" serve só a este conferidor.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { palavras, problemasDeTexto } from './regras-texto.mjs';
import { contaCerta } from './regras-resolucao.mjs';

export const ARQUIVO_ABERTAS = 'abertas.json'; // em conteudo-2027/
export const LIMITES = { titulo: 40, enunciado: 60, esperada: 70, criterio: 20, pronto: 10 }; // título em letras; o resto em palavras
const CAMPOS = ['id', 'habilidade', 'titulo', 'enunciado', 'esperada', 'criterios', 'pronto', 'contas'];
const texto = (v) => typeof v === 'string' && v.trim() !== '';

export function problemasDaAberta(a, habilidades) {
  const p = [];
  if (!habilidades.has(a.habilidade)) p.push(`habilidade "${a.habilidade}" não está na matriz`);
  if (!/^_a\d{2}$/.test(String(a.id).replace(a.habilidade, ''))) p.push('"id" precisa ser a habilidade e o número, como 9N2.3_a01');
  const estranhos = Object.keys(a).filter((k) => !CAMPOS.includes(k));
  if (estranhos.length) p.push(`campo(s) que não existem: ${estranhos.join(', ')}`);
  const criterios = Array.isArray(a.criterios) ? a.criterios : [];
  if (criterios.length < 2 || criterios.length > 4) p.push('"criterios" precisa ser uma lista de 2 a 4');
  const textos = [['titulo', a.titulo], ['enunciado', a.enunciado], ['esperada', a.esperada], ...criterios.map((c) => ['criterio', c]), ...('pronto' in a ? [['pronto', a.pronto]] : [])];
  for (const [nome, t] of textos) {
    if (!texto(t)) { p.push(`"${nome}" vazio`); continue; }
    const tamanho = nome === 'titulo' ? t.length : palavras(t);
    if (tamanho > LIMITES[nome]) p.push(`"${nome}" com ${tamanho} (máximo ${LIMITES[nome]})`);
    if (/[<>]/.test(t)) p.push(`"${nome}": só texto simples, sem marcação`);
    problemasDeTexto(t).forEach((e) => p.push(`"${nome}": ${e}`));
  }
  for (const c of a.contas ?? []) if (contaCerta(c) !== true) p.push(`a conta "${c}" não fecha`);
  return p;
}

// A lista inteira: cada atividade e os códigos repetidos.
export function problemasDasAbertas(lista, habilidades) {
  const vistos = new Set();
  return lista.flatMap((a) => {
    const repetido = vistos.has(a.id) ? ['ID repetido'] : [];
    vistos.add(a.id);
    return [...repetido, ...problemasDaAberta(a, habilidades)].map((x) => `${a.id}: ${x}`);
  });
}

// As aprovadas (nenhuma, se o arquivo ainda não existe).
export function lerAbertas(pasta) {
  const caminho = join(pasta, ARQUIVO_ABERTAS);
  return existsSync(caminho) ? JSON.parse(readFileSync(caminho, 'utf8')) : [];
}
export const paraOApp = ({ id, habilidade, titulo, enunciado }) => ({ id, habilidade, titulo, enunciado });
export const paraOPainel = ({ contas: _c, ...a }) => a;
