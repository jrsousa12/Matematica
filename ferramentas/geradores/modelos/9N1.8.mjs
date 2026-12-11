// Modelos da habilidade 9N1.8 (frações equivalentes).
import { frac, mdc } from '../util.mjs';

const sorteia = (r) => { const b = r.int(3, 9), a = r.int(1, b - 1); return mdc(a, b) === 1 ? { a, b, k: r.int(2, 5) } : null; };

export default [
  {
    nome: 'fracao-equivalente', habilidade: '9N1.8', tipo: 'multipla_escolha', dificuldade: 'facil',
    descricao: 'Qual fração é equivalente a a/b? A certa multiplica numerador e denominador pelo mesmo número.',
    gerar(r) {
      const s = sorteia(r);
      if (!s) return null;
      const { a, b, k } = s;
      return {
        enunciado: `Qual das frações abaixo é equivalente a ${frac(a, b)}?`, certa: frac(a * k, b * k),
        erros: r.embaralhar([
          { texto: frac(a * k, b), motivo: `Só o numerador foi multiplicado por ${k}. O denominador também precisa: ${b} × ${k} = ${b * k}.` },
          { texto: frac(a, b * k), motivo: `Só o denominador foi multiplicado por ${k}. O numerador também precisa: ${a} × ${k} = ${a * k}.` },
          { texto: frac(a + k, b + k), motivo: `Somou ${k} em cima e embaixo. Para obter uma fração equivalente é preciso multiplicar, não somar.` },
          { texto: frac(b * k, a * k), motivo: `Numerador e denominador foram trocados.` },
        ]),
        acerto: `Multiplicando numerador e denominador por ${k}: ${a} × ${k} = ${a * k} e ${b} × ${k} = ${b * k} (${frac(a * k, b * k)}).`,
        erro: `A resposta certa é ${frac(a * k, b * k)}. Para obter uma fração equivalente, multiplique cima e baixo pelo mesmo número: ${a} × ${k} = ${a * k} e ${b} × ${k} = ${b * k}.`,
      };
    },
  },
  {
    nome: 'completar-equivalencia', habilidade: '9N1.8', tipo: 'numerica', dificuldade: 'media',
    descricao: 'Completar a igualdade a/b = ?/(b·k); o erro típico é somar em vez de multiplicar.',
    gerar(r) {
      const s = sorteia(r);
      if (!s) return null;
      const { a, b, k } = s;
      return {
        enunciado: `Complete a igualdade: ${frac(a, b)} = ${frac('?', b * k)}. Qual número vai no lugar do ?`, certa: String(a * k), conta: `${a} × ${k}`,
        erros: [
          { texto: String(a + (b * k - b)), motivo: `Somou ao numerador a diferença entre os denominadores (${b * k} − ${b}). O correto é multiplicar: o denominador foi multiplicado por ${k}.` },
          { texto: String(k), motivo: `${k} é o número pelo qual se multiplica, não o novo numerador. O novo numerador é ${a} × ${k}.` },
          { texto: String(a), motivo: `O numerador não pode ficar igual: o denominador mudou de ${b} para ${b * k}, então o numerador também é multiplicado por ${k}.` },
        ],
        acerto: `De ${b} para ${b * k} multiplicou-se por ${k}; então ${a} × ${k} = ${a * k}.`,
        erro: `Veja por quanto o denominador foi multiplicado: ${b} × ${k} = ${b * k}. O numerador recebe a mesma multiplicação: ${a} × ${k} = ${a * k}.`,
      };
    },
  },
  {
    nome: 'equivalentes-verdadeiro-ou-falso', habilidade: '9N1.8', tipo: 'verdadeiro_falso', dificuldade: 'media',
    descricao: 'Afirma que duas frações são equivalentes; nas falsas, o denominador foi multiplicado por outro número.',
    gerar(r, alvo) {
      const s = sorteia(r);
      if (!s) return null;
      const { a, b, k } = s, outro = k + r.int(1, 2);
      const d = alvo ? b * k : b * outro;
      return {
        enunciado: `As frações ${frac(a, b)} e ${frac(a * k, d)} são equivalentes.`, correta: alvo,
        acerto: alvo ? `De ${frac(a, b)} para ${frac(a * k, b * k)} multiplicou-se cima e baixo por ${k}.` : `O numerador foi multiplicado por ${k} e o denominador por ${outro}. Para serem equivalentes, os dois são multiplicados pelo mesmo número: ${frac(a, b)} = ${frac(a * k, b * k)}.`,
        erro: alvo ? `É verdadeiro. Multiplicando ${a} e ${b} por ${k}, obtém-se ${a * k} e ${b * k}.` : `É falso. O numerador foi multiplicado por ${k} e o denominador por ${outro}. Frações equivalentes multiplicam os dois pelo mesmo número: ${frac(a, b)} = ${frac(a * k, b * k)}.`,
      };
    },
  },
];
