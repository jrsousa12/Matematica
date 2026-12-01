// Contas da avaliacao diagnostica (materiais/avaliacao-diagnostica.md), escritas lendo so os enunciados.
// Chave: versao + numero (A1..A20, B1..B20). Formas: texto = conta; { expr, irredutivel } = fracao simplificada;
// { expr, avaliarAlt } = a propria alternativa e uma conta; LETRA_LIDA = resposta em texto (conferida por leitura).
export const CONTAS = {
  A1: '1340 + 485 - 120', A2: '576 + 348', A3: '3 + 1', A4: '24 × 18 - 350', A5: '-4 + 13', A6: '(-15) - (-9) + (-4)',
  A7: '8 × 6 + 5 × (-4)', A8: '(-72) ÷ (-8) × (-2)', A9: '36 - 24 ÷ 4 × 3 + 2',
  A10: { expr: '(4 × 35 - 20) ÷ 3', avaliarAlt: true }, A11: { expr: '12 ÷ 32', irredutivel: true },
  A13: '2 ÷ 5 + 1 ÷ 3', A14: '5 ÷ 6 - 1 ÷ 4', A15: '3 ÷ 5 × 45', A16: '(9 ÷ 4) ÷ (3 ÷ 8)', A17: '50 - 14,75 - 6,50',
  A18: '7,2 ÷ 0,4', A19: '180 × (1 - 25%)', A20: '34 ÷ 40',
  B1: '1520 + 390 - 245', B2: '689 + 415', B3: '5 + 1', B4: '26 × 15 - 310', B5: '-6 + 14', B6: '(-18) - (-11) + (-5)',
  B7: '9 × 7 + 6 × (-3)', B8: '(-63) ÷ (-7) × (-3)', B9: '40 - 18 ÷ 3 × 4 + 5',
  B10: { expr: '(3 × 42 - 18) ÷ 4', avaliarAlt: true }, B11: { expr: '12 ÷ 36', irredutivel: true },
  B13: '3 ÷ 8 + 1 ÷ 4', B14: '4 ÷ 5 - 1 ÷ 2', B15: '5 ÷ 8 × 48', B16: '(10 ÷ 3) ÷ (5 ÷ 6)', B17: '50 - 16,80 - 11,45',
  B18: '8,4 ÷ 0,6', B19: '240 × (1 - 25%)', B20: '42 ÷ 50'
};
// Respostas em texto (quem come mais: 5/6 > 3/4 > 2/3; 4/5 > 3/4 > 7/10).
export const LETRA_LIDA = { A12: 'A', B12: 'A' };
