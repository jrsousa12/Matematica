// Parte do pedido ao Gemini para os tipos novos de questão (Etapa 6). Entra com --tipos-novos ou --so-tipos-novos (gerar-pedido-ia.mjs).
export const TIPOS_NOVOS_PEDIDO = ['lacuna', 'predicao', 'analise_erro', 'ordenar', 'ligar_pares', 'calculo_guiado'];
export const NOMES_NOVOS = {
  lacuna: 'lacuna', predicao: 'predição', analise_erro: 'análise do erro', ordenar: 'ordenar', ligar_pares: 'ligar pares', calculo_guiado: 'cálculo guiado',
};
export const FRACAO_DE_NOVOS = 0.3;   // cerca de 30% das questões pedidas são de tipos novos, repartidas entre os 6
export const SO_NOVOS = 'so';          // --so-tipos-novos: o lote inteiro é de tipos novos (habilidade que já tem 50 das comuns)

const ALTS = '"alternativas": ["texto A", "texto B", "texto C", "texto D"],\n    "correta": "C",\n    "explicacao_alternativas": { "A": "motivo", "B": "motivo", "D": "motivo" },';
const COMUM = '"dificuldade": "media",\n    "contextualizada": false,';
const FIM = '"explicacao_acerto": "Correto! ...",\n    "explicacao_erro": "A resposta certa é ... (caminho certo)"';

export const MODELO_NOVOS = `[
  {
    "tipo": "lacuna",
    ${COMUM}
    "enunciado": "O único número primo par é ___.",
    ${ALTS}
    ${FIM}
  },
  {
    "tipo": "predicao",
    ${COMUM}
    "enunciado": "Se o lado de um quadrado dobra, o que acontece com a área?",
    ${ALTS}
    ${FIM}
  },
  {
    "tipo": "analise_erro",
    ${COMUM}
    "enunciado": "Camila resolveu 2x + 1 = 7. Em qual linha ela errou?",
    "linhas": ["2x + 1 = 7", "2x = 7 + 1", "2x = 8", "x = 4"],
    "correta": 2,
    "explicacao_alternativas": { "1": "por que a linha 1 está certa (opcional, para as outras linhas certas)" },
    ${FIM}
  },
  {
    "tipo": "ordenar",
    ${COMUM}
    "enunciado": "Coloque em ordem crescente.",
    "correta": ["-2", "0", "1/2", "3"],
    ${FIM}
  },
  {
    "tipo": "ligar_pares",
    ${COMUM}
    "enunciado": "Ligue cada equação à sua solução.",
    "correta": [["x + 1 = 3", "x = 2"], ["2x = 8", "x = 4"], ["x - 5 = 0", "x = 5"]],
    ${FIM}
  },
  {
    "tipo": "calculo_guiado",
    ${COMUM}
    "enunciado": "Resolva 2x + 1 = 7 em dois passos.",
    "passos": ["Quanto vale 2x?", "Quanto vale x?"],
    "correta": ["6", "3"],
    "conta": "(7 - 1) / 2",
    ${FIM}
  }
]`;

const MODELOS_JUNTO = `
Além dos três modelos acima, use também estes (todos com o mesmo "explicacao_acerto" e "explicacao_erro"):

\`\`\`json
${MODELO_NOVOS}
\`\`\`
`;

// so = true: os modelos já estão no começo do pedido, então aqui vão só as regras de cada tipo.
export const regrasNovos = (so = false) => `
## Tipos novos (valem junto com as regras acima)
${so ? '' : MODELOS_JUNTO}
- **lacuna:** igual à múltipla escolha, mas o enunciado tem "___" (três traços) no lugar do que falta.
- **predicao:** igual à múltipla escolha; o enunciado pergunta o que vai acontecer se algo mudar (o aluno prevê antes de calcular).
- **analise_erro:** "linhas" é a resolução de um colega, de 3 a 6 linhas, com **exatamente um** erro; "correta" é o número (inteiro, sem aspas)
  da linha com o erro. O erro deve ser um erro comum de aluno. "explicacao_alternativas" é opcional, com chaves "1", "2"... e nunca na linha do erro.
- **ordenar:** "correta" tem de 3 a 6 itens **na ordem certa** (o aplicativo embaralha), em texto simples (use 1/2, não HTML), sem itens repetidos.
- **ligar_pares:** "correta" tem de 3 a 5 pares ["esquerda", "direita"], em texto simples; cada item da direita só combina com um da esquerda.
- **calculo_guiado:** "passos" tem de 2 a 4 perguntas; "correta" tem uma resposta numérica (em texto: "6", "-3/4", "0,5") por passo, na mesma ordem.
  Opcional: "formas" (uma por passo: "fracao_irredutivel", "decimal" ou null). "conta" confere o **último** passo.
- **Nunca mostre a resposta:** em "ordenar" e "ligar_pares", o item não traz o resultado ao lado (errado: "2x (6)"; certo: "2x"). A figura não traz o
  resultado, os passos já em ordem nem o valor pedido num passo.
- **Cálculo guiado só pede número:** nenhum passo pede para escrever palavra (errado: "Qual operação? (escreva dividir)").
- **Escreva como aparece na tela:** potências como 3², 10⁻³ (nunca "^" nem "<sup>") e sem emojis nem setas como "↔".
- **Análise do erro sem correção:** as linhas são só a resolução do colega; nenhuma começa com "O correto é", "Na verdade" ou parecido.
- **Figura em cartões:** texto com mais de 14 letras não cabe lado a lado; desenhe um cartão embaixo do outro, na largura toda.
- **Conte antes de marcar o gabarito:** em contagem de possibilidades, diga no enunciado se a ordem importa.
- Para lacuna, predição e análise do erro, o campo "conta" só se aplica a lacuna e predição que tenham cálculo. Ordenar, ligar pares e análise do erro não levam "conta".
- Nos tipos de lista, o enunciado diz o que o aluno deve fazer ("Coloque em ordem crescente", "Ligue cada...", "Toque na linha em que...").
`;
