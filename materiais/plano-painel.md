# Plano do novo painel do professor

Situação: **feito em 30/12/2026 (painel 2.0.0 e app 3.12.0, no `teste`)**: etapas 1 a 6 e as 6 funções novas (N1 a N6). A direção de visual foi escolhida pelo Claude, a pedido do professor. Falta ele ver no celular, no tablet e no monitor.

## Para que e por quê

O painel cresceu até 12 abas lado a lado. O professor quer usar principalmente **no celular**, sem estranhar num tablet de
10 polegadas ou num monitor de 20, com visual **sofisticado, moderno e premium** (linhas e traços bem desenhados) e
organização de primeiro nível: achar o que quer fazer sem caçar abas, e aprender usando.

Ordem do que ele faz, do mais frequente para o menos (confirmada por ele):

1. Ver quem não está estudando ou está com dificuldade.
2. Descobrir qual habilidade a turma errou, para retomar na aula.
3. Liberar conteúdo e gerar códigos (simulado, desafio).
4. Projetar ou consultar uma questão em sala.
5. Relatórios, documentos e configurações.

## O que é sucesso

- Abrir no celular e saber, sem rolar muito, quem precisa de ajuda e o que retomar em aula.
- Cada tarefa da lista acima a no máximo 2 toques da tela inicial.
- A mesma organização no celular, no tablet e no monitor, aproveitando o espaço nas telas grandes.

**Não é objetivo:** mudar o app do aluno (salvo função nova aceita que dependa dele) ou enviar modelos de documentos
(guardado para o ano que vem). **Seria fracasso:** ficar bonito e sumir alguma função, ou a informação ficar mais longe.

## Regras que valem

Sem internet e sem bibliotecas novas; letras e ícones dentro do projeto, sem emojis; cores só em `css/tokens*.css`;
arquivos até 300 linhas; prévia aprovada antes de cada tela; primeiro no `teste`; teste automatizado e 100% antes do
`main`; o aviso "apagar aluno e turma" e as travas de apagar continuam; nomes dos alunos só no computador e na nuvem já
usada hoje.

## Caminhos considerados

1. **Reorganizar e redesenhar por etapas (escolhido).** Aproveita os cálculos já testados; telas novas e antigas
   convivem no teste por um tempo.
2. **Só repaginar as 12 abas.** Mais rápido, mas o professor continuaria procurando as coisas.
3. **Painel novo do zero.** Liberdade total, porém demorado, dois painéis para manter e risco de esquecer função.

## Organização proposta: 4 áreas

No celular, barra embaixo (ao alcance do polegar). No tablet e no monitor, barra na lateral, com lista e detalhe lado a
lado. Uma busca sempre no alto.

| Área | O que responde | O que entra (tela de hoje) |
| :--- | :--- | :--- |
| **Hoje** | Quem precisa de mim? O que retomo? | Resumo da turma, alunos que precisam de atenção, habilidades mais erradas, respostas abertas para corrigir, avisos de erro, envios atrasados |
| **Turma** | Como está cada um e cada assunto? | Alunos (Painel e Turma) e ficha do aluno; Habilidades; Contas do dia; chamada, códigos de ligação, termo, senha esquecida; medalhas e nota de participação |
| **Aula** | O que libero, mostro e aplico? | Liberação, datas das provas, pausas; Simulados e Desafios; Questões e modo projetor; Atividades abertas |
| **Ajustes** | O resto | Importar, Exportar, Documentos, turma e metas, PIN, cópia de segurança, limpar computador, apagar turma |

Cartões que hoje ocupam a tela inicial sem pedir ação ("Visual da turma", medalhas, gráfico por semana, nota de
participação) saem de "Hoje" e vão para Turma.

## Visual

- Aparência de sistema atual: muito respiro, poucas cores, uma cor de destaque, linhas finas e bem alinhadas, cantos
  consistentes, números grandes e legíveis, gráficos e ícones desenhados em SVG.
- Verde, amarelo e vermelho só para situação, sempre com palavra ou ícone junto.
- Tema claro e escuro. Contraste mínimo de 4,5 no texto. Alvos de toque de pelo menos 44 px no celular.
- Estados desenhados: vazio, carregando, erro e sem internet.
- A etapa 1 começa com **3 direções de visual** em prévia, para o professor escolher.

## Etapas (uma por conversa, cada uma com prévia antes do código)

| Etapa | Entrega | Pronta quando |
| :---: | :--- | :--- |
| 1 | Visual (escolha entre 3 direções), barra e lateral, componentes (cartão, lista, ficha, botão, gráfico) | As telas de hoje já abrem dentro das 4 áreas, nos 3 tamanhos, sem perder função |
| 2 | **Hoje** | Mostra quem precisa de atenção, com motivo claro, e o que retomar |
| 3 | **Turma** e ficha do aluno | Alunos, habilidades e contas num só lugar |
| 4 | **Aula** | Liberar, gerar código e projetar, pensado para usar em sala |
| 5 | **Ajustes** | Importar, relatórios, documentos e segurança |
| 6 | Funções novas aceitas | Uma por vez |

**Alerta que separa (decidir na etapa 2):** hoje qualquer um de três sinais marca o aluno, e nos dados fictícios os 11
aparecem em risco. Proposta: três níveis ("Precisa de você", "Acompanhar", "Em dia"), com motivo em frase simples
("sem estudar há 9 dias") e limites ajustáveis.

## Funções novas: aceitar ou recusar

| Código | Função | O que custa | Decisão |
| :---: | :--- | :--- | :---: |
| N1 | Liberar conteúdo pelo painel, sem enviar arquivo pelo GitHub | Usa a nuvem; precisa de regra nova no Firebase e mudança no app | |
| N2 | Busca única: aluno, habilidade, questão ou ação | Só painel | |
| N3 | "Retomar em aula": as 3 habilidades mais erradas na semana, com questões prontas para projetar | Só painel | |
| N4 | Resumo da semana para imprimir ou compartilhar | Só painel | |
| N5 | Progresso das olimpíadas no painel (hoje fica só no celular) | Mexe no app e no painel | |
| N6 | Anotações do professor na ficha do aluno (só no computador e na cópia de segurança) | Só painel | |

## Fica a critério de quem construir

Nomes de arquivos, divisão dos módulos, desenho dos ícones e a ordem interna de cada etapa. Os testes de tela do painel
serão reescritos junto com cada área.
