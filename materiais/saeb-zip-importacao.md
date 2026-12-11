# Importação do zip de habilidades SAEB (9º ano) — 11/12/2026

Origem: `materiais/origem-saeb/habilidades_saeb_9ano_completo.zip` (11 arquivos, 20 questões cada, 220 no total).
Origem das questões não informada no arquivo: a fonte está marcada como "publica, a confirmar" em cada questão. Confirmar.

## 1. Situação

- **Publicado:** 220 questões aprovadas e gravadas em `conteudo-2027/questoes/` (9N1.2 e 9N2.4 eram habilidades sem questão antes). Publicadas no app e no painel.
- **Versão do conteúdo:** `content_version` 1.5.2 (blocos.json) e `VERSAO` mat9-v1.5.2 (sw.js).
- **Verificação:** `verificar.mjs` sem FALHA e sem AVISO (95 testes das ferramentas passam).

## 2. Comparação com o banco 2027 (antes da importação)

Pelo texto do enunciado, sem sinais nem números perdidos: 0 idênticas, 3 parecidas (mesmo modelo, números diferentes, em 9N1.8 e 9N2.3), 217 novas.

## 3. Ajustes feitos na origem (ferramentas: conversão do zip)

Todos aprovados pelo professor ("consolide... ser inseridos").

**Erros previstos trocados (10 questões).** Em questões numéricas, o validador recusa erro previsto que tenha o mesmo valor da resposta. Como a fração sem simplificar era o erro previsto, ela foi trocada por outro erro comum:

| Questão | Antes | Depois |
| :--- | :--- | :--- |
| 9N1.4 q13 | −3/4 (igual a −0,75) | −0,8 (não converteu −3/4 e comparou só decimais) |
| 9N1.7 q13 | 15/20 | 4/3 (inverteu numerador e denominador) |
| 9N1.7 q19 | 30/8 | 3/4 (considerou só o quarto quadrado) |
| 9N1.8 q5 | 15/25 | 3/25 (dividiu só o numerador) |
| 9N1.8 q6 | 18/24 | 3/24 (dividiu só o numerador) |
| 9N1.8 q13 | 6/10 e 21/35 | 21/70 e 6/70 (dividiu só o numerador) |
| 9N1.9 q6 | 20/100 | 1/100 (leu 20% como 1/100) |
| 9N1.9 q12 | 36/100 e 18/50 | 36/10 e 36/50 (denominador errado) |
| 9N1.9 q19 | 15/99 | 5/99 (dividiu só o numerador) |

**Equilíbrio de letras:** 9N1.4 q1 teve as alternativas A e B trocadas (B era a certa em 6 de 15 questões de múltipla escolha).

**Correção de um erro desta nota:** a versão anterior dizia que o 9N1.4 q13 tinha gabarito errado. Não tinha: o enunciado diz −3/4 e −4/5, e a resposta −0,75 está certa. A recusa era do mesmo tipo das outras (erro previsto igual à resposta).

## 4. Correções no validador (código)

- `ferramentas/ia/receber.mjs` (já no commit anterior): conta de porcentagem aceita a fração ou o número da porcentagem.
- `ferramentas/calculo/conferir-questao.mjs`:
  - porcentagem: mesma regra no conferidor de cálculo;
  - "forma irredutível": alternativas equivalentes ainda simplificáveis são distratores legítimos; só a certa pode ser irredutível (antes, acusava "duas respostas certas" em 9N1.8 q2, q10 e q18);
  - leitura à mão e solução escrita à mão passam antes do automático (9N1.1 q68, 9N1.11 q78 e 9N1.4 q62).
  - expressões nas alternativas (2 × 3², 2³ × 5) são calculadas (o avaliador aceita potência com expoente inteiro);
  - "decomposição em fatores primos": só a alternativa com fatores primos de verdade conta ("2 × 9" não é decomposição). Corrigiu 9N1.11 q053 e q056, que eram avisos antigos do banco.
- `ferramentas/conteudo/regras-texto.mjs`: "<" seguido de espaço é sinal de comparação, não tag HTML (antes, acusava 16 textos com "0,58 < 0,60").
- Testes novos em `ferramentas/calculo/calculo.test.mjs`; todos os testes das ferramentas passam (94).

## 5. Próximos passos

- Confirmar a fonte das 220 questões (publicação oficial ou autoral). Hoje estão marcadas como "publica, a confirmar".
