# Plano da Fase 6: ferramentas de produção de questões (11/12/2026, aprovado e feito)

**Feito no mesmo dia (partes 6a a 6e).** Diferenças em relação ao plano: o modelo de variação fica em um arquivo por **habilidade** (com 1 a 3 modelos), não por modelo; o nome do rascunho é livre (`--lote`); `conferir-lote.mjs` serve para reconferir depois de mexer à mão. Decisões em `REFERENCIA.md` ("Fase 6 concluída").

Base: `planejamento-2027.md` (seção 3, "Produção do banco de questões"), formato 2027 (`REFERENCIA.md`, "Formato do conteúdo 2027")
e os conferidores que já existem (`conferir-estrutura-2027`, `conferir-calculo --2027`, `conferir-teoria-2027`, `conferir-figuras`).

**O que a Fase 6 entrega:** três caminhos para fazer questões novas, todos chegando ao mesmo lugar e passando pelos mesmos
conferidores antes de o professor revisar. A meta da Fase 7 é 50 ou mais questões por habilidade do 1º bimestre (11 habilidades,
cerca de 420 questões novas); sem estas ferramentas, isso seria escrito e conferido à mão.

1. **Gerador por variação:** um modelo com números sorteados vira várias questões, com gabarito e distratores calculados por código.
2. **Pacote de pedido para outra IA (Gemini ou DeepSeek):** um texto pronto para colar no chat; a resposta volta pelo mesmo conferidor.
3. **Modelo do professor:** o professor escreve em texto simples (Markdown) e um script converte para o formato do app.

## 1. Como o caminho é o mesmo para as três fontes

```
gerador / outra IA / professor  →  conteudo-2027/rascunho/<lote>.json  →  conferidores + ficha do lote
                                →  professor revisa a ficha  →  aprovar-lote.mjs  →  conteudo-2027/questoes/  →  publicar
```

- **Rascunho:** pasta `conteudo-2027/rascunho/`, que o app, o painel e o `publicar-conteudo.mjs` não leem. Nada vai direto para `questoes/`.
- **Ficha do lote:** `materiais/lotes/<lote>.md`, legível no celular: cada questão com enunciado, alternativas, certa, motivo de cada
  errada e o resultado dos conferidores. O professor responde "aprovado" ou "aprovado menos 9N2.3_q031 e q040".
- **Aprovar:** `aprovar-lote.mjs <lote> [--menos ID,ID]` dá os IDs definitivos (próximo número livre da habilidade), move para
  `questoes/`, roda o `verificar.mjs` e lembra de subir `content_version`/`VERSAO` e publicar.

## 2. Partes (uma por vez, cada uma revisável)

| Parte | O que entrega | Como se confere |
| :--- | :--- | :--- |
| 6a | **Lote e aprovação (base das três fontes):** pasta `rascunho/`; `conferir-lote.mjs` (regras da questão, repetição de enunciado com o banco, letras certas equilibradas no lote, cálculo); ficha `materiais/lotes/<lote>.md`; `aprovar-lote.mjs`. O `conferir-calculo --2027` passa a aceitar a conta guardada na própria questão gerada (ver regra 4) | testes com um lote de exemplo; `verificar.mjs` |
| 6b | **Motor do gerador por variação:** `gerar-variacoes.mjs --modelo <nome> --quantidade N [--semente S]`; modelos em `ferramentas/geradores/modelos/` (um arquivo pequeno por modelo); sorteio com semente (repetível), sem duas variações com os mesmos números, letra certa equilibrada, tipos múltipla escolha, numérica e V/F; `--amostra` gera a ficha do modelo com 5 exemplos para o professor | testes: mesma semente = mesmo lote; todo lote gerado passa no `conferir-lote` |
| 6c | **Primeiros modelos do 1º bimestre (proposta, conteúdo do professor):** 1 ou 2 modelos de exemplo por habilidade onde a variação serve bem: 9N1.5 (operações com frações e negativos), 9N1.8 (frações equivalentes), 9N1.9 (fração, decimal e %), 9N2.3 (porcentagem), 9N1.11 (múltiplos, divisores, fatoração), 9N2.4 (MMC e MDC), 9N1.2 (decompor decimais), 9N1.4 (comparar e ordenar). Só as fichas de amostra; nada entra no banco nesta fase | **professor revisa as fichas dos modelos** |
| 6d | **Pacote de pedido para outra IA:** `gerar-pedido-ia.mjs --habilidade 9N1.11 --quantidade 20` monta `ferramentas/saida/pedidos/<habilidade>.md` com a descrição da habilidade, o formato em JSON, as regras (4 alternativas, motivo de cada errada, letra certa variando, sem emoji, português do 9º ano), 2 questões aprovadas da mesma habilidade como exemplo, a lista de enunciados que já existem (para não repetir) e a distribuição de letras e dificuldades exigida. `receber-lote.mjs resposta.json` limpa o que a IA costuma mandar errado (texto antes do JSON, aspas tortas), marca `fonte: ia` e põe no rascunho | teste com uma resposta de exemplo com erros comuns |
| 6e | **Modelo do professor:** arquivo `materiais/modelo-questao-professor.md` (como escrever, com um exemplo de cada tipo) e `converter-professor.mjs arquivo.md`, que lê o texto e põe no rascunho com `fonte: autoral` (ou `publica`, com a linha "Fonte:", para itens do SAEB/OBMEP adaptados). Erro de digitação vira mensagem clara com o número da linha | testes com um arquivo de exemplo; o professor escreve 2 questões de teste |

Cada ferramenta nova vai para "Comandos úteis" do `CLAUDE.md` e tem teste em `ferramentas/`. Nenhum arquivo passa de 200 linhas.
O app e o painel não mudam nesta fase (só recebem questões quando um lote for aprovado, já na Fase 7).

## 3. Regras para o professor decidir (com recomendação)

1. **Tudo passa pelo rascunho e pela ficha do lote,** venha de onde vier (inclusive questões do próprio professor, para passar pelos
   conferidores). Revisão por lote, com exceções por ID. Recomendo **sim**.
2. **O professor revisa o modelo, não cada variação:** o modelo é código (escrito pelo Claude); o professor lê a ficha do modelo
   (a regra em português, os erros previstos com o motivo e 5 exemplos sorteados). Aprovado o modelo, os lotes dele passam só pelos
   conferidores e por uma olhada rápida na ficha do lote. Recomendo **sim**.
3. **Limite de variações:** no máximo 12 questões de um mesmo modelo e no máximo metade das questões de uma habilidade vindas de
   variação, para o aluno não sentir que é "sempre a mesma conta". O resto vem de outra IA, do professor ou de itens públicos.
   Recomendo **sim**.
4. **Conta junto da questão gerada:** a questão de variação guarda a conta que a resolve (ex.: `"conta": "3/4 + 1/2"`) num campo
   interno lido pelo `conferir-calculo`, em vez de crescer o `solucoes.mjs` à mão. O app ignora o campo (o publicar o retira).
   Recomendo **sim**.
5. **Distratores por erro típico com nome:** cada modelo lista erros comuns ("somou os denominadores", "esqueceu o sinal",
   "dividiu em vez de multiplicar"), cada um com o motivo que o aluno vê. A alternativa errada é o resultado desse erro, calculado.
   Se dois erros derem o mesmo número, o gerador troca de sorteio. Recomendo **sim**.
6. **Um pacote de pedido só, para qualquer IA:** o mesmo texto serve para Gemini e DeepSeek (o professor cola no chat e copia a
   resposta para um arquivo). A resposta precisa ser só JSON; o `receber-lote` aceita pequenos desvios e recusa o resto com motivo.
   Recomendo **sim**.
7. **Modelo do professor em Markdown** (texto com marcações simples, escrito no bloco de notas, no Google Docs ou no celular), não
   planilha: alternativas e explicações longas ficam ruins em célula. A certa é marcada com `*` no fim da linha. Recomendo **sim**.

## 4. Fora desta fase

- Produzir as cerca de 420 questões do 1º bimestre e as lições: é a Fase 7 (com revisão pedagógica do professor).
- Buscar e adaptar itens públicos (SAEB, OBMEP): entram pelo modelo do professor (regra 7) com a fonte; conferir os termos de uso
  de cada fonte antes, na Fase 7.
- Geradores com figura (geometria, gráficos): o motor de figuras já existe, mas os modelos ficam para quando chegarem os bimestres
  de geometria e estatística.
- Teste das listas em PDF/Docs com o motor de figuras: futuro.

Modelo recomendado: Sonnet para 6a, 6b, 6d e 6e (código seguindo este plano); Opus para 6c (os erros típicos e os textos dos
modelos são decisão pedagógica).
