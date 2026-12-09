// Resposta numérica (formato 2027): lê o que o aluno digitou e compara com o gabarito da questão.
// Ainda não é usado pelo app (entra na Fase 3); os conferidores já usam este mesmo código.
// Aceita: inteiro, decimal com vírgula ou ponto, fração a/b, sinal de menos (- ou −), espaços nas pontas.
// Um único "." ou "," é separador decimal ("1.250" = 1,25); com os dois ("1.250,5"), o ponto separa milhar.

const mdc = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };

// Fração exata { n, d } (d > 0, irredutível) ou null quando o texto não é um número.
function fracao(n, d) {
  if (d === 0 || !Number.isSafeInteger(n) || !Number.isSafeInteger(d)) return null;
  if (d < 0) { n = -n; d = -d; }
  const g = mdc(n, d);
  return { n: n / g, d: d / g };
}

function decimal(txt) {
  let t = txt;
  if (t.includes('.') && t.includes(',')) {
    if (!/^\d{1,3}(\.\d{3})+,\d+$/.test(t)) return null;
    t = t.replace(/\./g, '');
  }
  t = t.replace(',', '.');
  const m = t.match(/^(\d+)(?:\.(\d+))?$/);
  if (!m) return null;
  const casas = (m[2] ?? '').length;
  return fracao(Number(m[1] + (m[2] ?? '')), 10 ** casas);
}

// Lê o texto e devolve { valor: {n,d}, forma: 'inteiro'|'decimal'|'fracao', irredutivel } ou null.
export function lerNumero(texto) {
  let t = String(texto ?? '').trim().replace(/\s+/g, '').replace(/−/g, '-');
  let sinal = 1;
  if (t.startsWith('-')) { sinal = -1; t = t.slice(1); }
  if (!t) return null;
  const partes = t.split('/');
  if (partes.length > 2) return null;
  if (partes.length === 2) {
    if (!/^\d+$/.test(partes[0]) || !/^\d+$/.test(partes[1])) return null;
    const n = Number(partes[0]), d = Number(partes[1]), v = fracao(sinal * n, d);
    return v && { valor: v, forma: 'fracao', irredutivel: mdc(n, d) === 1 && d !== 1 };
  }
  const v = decimal(t);
  if (!v) return null;
  return { valor: fracao(sinal * v.n, v.d), forma: /[.,]/.test(t) ? 'decimal' : 'inteiro', irredutivel: true };
}

const iguais = (a, b) => a.n === b.n && a.d === b.d;

// O formato digitado atende à forma pedida pela questão? Sem "forma", qualquer escrita equivalente vale.
// "fracao_irredutivel": fração já simplificada (ou inteiro, quando o valor é inteiro). "decimal": sem barra de fração.
export const FORMAS = ['fracao_irredutivel', 'decimal'];
function atendeForma(lido, forma) {
  if (!forma) return true;
  if (forma === 'decimal') return lido.forma !== 'fracao';
  if (forma === 'fracao_irredutivel') return lido.valor.d === 1 ? lido.forma === 'inteiro' : lido.forma === 'fracao' && lido.irredutivel;
  return false;
}

// Confere a resposta do aluno. Devolve { lida, certa, motivo }:
// lida = false quando o texto não é número (o app pede para digitar de novo, sem contar erro);
// motivo = texto do erro previsto que casou (ou da forma pedida), para o aluno ver por que errou.
export function conferirNumerica(digitado, questao) {
  const lido = lerNumero(digitado);
  if (!lido) return { lida: false, certa: false, motivo: '' };
  const gabarito = lerNumero(questao.resposta);
  if (gabarito && iguais(lido.valor, gabarito.valor)) {
    if (atendeForma(lido, questao.forma)) return { lida: true, certa: true, motivo: '' };
    const pedido = questao.forma === 'decimal' ? 'na forma decimal' : 'como fração irredutível (simplificada)';
    return { lida: true, certa: false, motivo: `O valor está certo, mas a questão pede a resposta ${pedido}.` };
  }
  const previsto = (questao.erros_previstos ?? []).find((e) => {
    const v = lerNumero(e.resposta);
    return v && iguais(v.valor, lido.valor);
  });
  return { lida: true, certa: false, motivo: previsto?.motivo ?? '' };
}
