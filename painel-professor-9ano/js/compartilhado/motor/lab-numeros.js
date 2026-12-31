// Números dos laboratórios, escritos como no caderno: vírgula, ponto de milhar e o sinal de menos de verdade. Funções puras.

export const entre = (v, min, max) => Math.max(min, Math.min(v, max));
export const mdc = (a, b) => (b ? mdc(b, a % b) : Math.abs(a));
export const numero = (v, casas = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas }).replace('-', '−').replace(/^−0$/, '0');

// Dinheiro em centavos inteiros: a conta nunca perde centavo. "R$ 60" ou "R$ 60,50"
export const reais = (centavos) => `R$ ${(centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: centavos % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;

// Cópia do começo de um desafio (só números, textos e listas). structuredClone não existe em celular antigo
export const copiar = (o) => JSON.parse(JSON.stringify(o));

export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
