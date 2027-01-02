# HANDOFF — App de Matemática 9º Ano

O presente do projeto, e só ele: onde estamos, o que falta e o que fazer a seguir. Ler antes de qualquer tarefa.
O que já terminou está em `materiais/arquivo/` (`historico.md`, e `handoff-ate-2027-01-01.md` com todos os detalhes antigos); decisões e mapa do código, em `REFERENCIA.md`. Consultar só por trecho, com `ferramentas/buscar.mjs`.

## Panorama (02/01/2027)

**Regra anti-retrabalho:** o que está como feito aqui não se refaz nem se relê. Quantidade de questões: `node ferramentas/contar-questoes.mjs [--faltam]`, nunca à mão.

| Frente | Estado atual |
| :--- | :--- |
| Versões | **`teste`: app 3.18.2 e painel 2.5.1**, desde 02/01/2027. **`main`: app 3.14.0 e painel 2.2.1**, desde 01/01/2027. Para voltar o `main` ao que era em 29/12: `239031a` (app 3.3.29, painel 1.22.25). |
| Banco de questões | **5.691 questões em 59 habilidades** no `teste` (3.997 no `main`), todas com 50 ou mais; 2.919 com apoio visual (51%); 2.265 de tipos novos. **74 lições** revisadas. Olimpíadas à parte: 300 da OLITEF e 50 da OBMEP. |
| No `teste`, esperando o `main` | Tipos novos do 2º bimestre (845, revisados com o Gemini) e do 3º (849, a revisar); abertura mais rápida (3.17.0); telas organizadas (3.18.0); painel em 11 telas (2.5.0). No painel 2.5.0, os 92 testes de tela passaram em 02/01. Bateria final do app 3.18.2 com o painel 2.5.1: a 1ª parou em 02/01 no `e2e-painel-partes` (defeito dos dados de exemplo do teste, não do painel; corrigido); a revisão de código e a de segurança foram feitas (5 defeitos corrigidos, nenhum de segurança); a bateria da versão corrigida está em andamento; só passar ao `main` com o PODE dela. |
| App do aluno | Completo: missões, lições, caderno de erros, Contas do dia, simulados, "Tenho um código" (simulado, desafio, revisão e trilha), desafio do bimestre, olimpíadas, jogos, 12 laboratórios, prêmios em "Minha coleção" e perfil. No principal só aparece o visual Constelação. |
| Painel | 11 telas em 4 áreas: Hoje; Turma (Alunos, Habilidades, Contas, Chamada); Aula (Liberar, Códigos, Questões, Abertas); Ajustes (Arquivos, Configurações). |
| Firebase (nuvem) | Código pronto e **desligado** até o professor criar os projetos, em fevereiro (`firebase/LEIA.md`, `materiais/plano-firebase.md`). Ao criar, publicar também a regra da liberação (`turmas/{turma}/publico/calendario`). Até lá vale o arquivo exportado. |
| Guardadas fora do banco | Sobras do pacote de 20/12 em `materiais/lotes/sobras-*-pacote-2026-12-20.json`. Não precisam voltar. |

> **ATENÇÃO: NÃO APAGAR ESTE AVISO** (pedido do professor, 26/12/2026). Vale até o professor mandar tirar, mesmo ao limpar ou resumir este arquivo.
>
> **O que "apagar aluno" e "apagar a turma" não fazem sozinhos:**
>
> 1. **Aluno que só manda arquivo é achado pelo nome.** O nome dele no app precisa ser igual ao da lista da chamada (acento e maiúscula não importam) e não pode haver dois iguais na lista. Se não bater, os dados dele **continuam no painel**: acertar o nome na lista e apagar de novo.
> 2. **Outro computador e arquivos já baixados se apagam à mão.** O painel só limpa a nuvem e o computador em que está aberto. Faltam os outros computadores com o painel, as cópias de segurança, os PDFs e os arquivos enviados pelos alunos.
> 3. **O registro de acesso anônimo do celular do aluno fica no Firebase.** É um número aleatório, sem nome. Em **janeiro de 2028**, depois de "Apagar a turma", apagar essa lista no site do Firebase (Authentication), **menos a conta do professor**.

**Sem aluno real até fevereiro ou março de 2027 (professor, 26/12/2026):** pode-se mudar regras, telas e dados à vontade. Quando a turma começar, volta o cuidado com o progresso dos alunos.

## Em andamento: organizar o app (plano aprovado em 01/01/2027, `materiais/plano-organizacao.md`)

| Etapa | Situação |
| :--- | :--- |
| 1. Documentos mais curtos | ✅ 01/01/2027 |
| 2. Velocidade: fim do download duplo; desenhos pesados só quando a tela abrir | ✅ 01/01/2027 (app 3.17.0) |
| 3. Telas: Praticar em 3 grupos, um só "Tenho um código", "Minha coleção", resumo único de prêmios | ✅ 02/01/2027 (app 3.18.0), com o resumo de prêmios em lista (opção A) |
| 4. Painel: de 14 telas para 11 | ✅ 02/01/2027 (painel 2.5.0), como na prévia aprovada |
| 5. Limpeza, bateria completa e passagem ao `main` | limpeza ✅ 02/01/2027 (app 3.18.1); bateria final em andamento; `main` só com a ordem do professor |

## Próximos passos

**Claude:** terminar a etapa 5: `antes-do-main` dizendo PODE e, só com a ordem do professor, passar ao `main`; com o "aprovado" do professor, pôr no app de teste os 14 lotes do 4º bimestre (700 questões, recebidas e conferidas em 02/01, em rascunho: fichas `materiais/lotes/<habilidade>-L6.md`); depois, só questões de OLITEF e OBMEP (a OBMEP tem 50 e a OLITEF, 300).

**Professor:**

0. Olhar o painel de teste (2.5.1): Alunos, Códigos, Liberar, Arquivos e Configurações, no celular e no computador. Olhar também o app de teste (3.18.2): Praticar, "Tenho um código", Perfil, "Minha coleção" e o fim de uma missão.
1. Dizer "aprovado" (ou "aprovado menos ...") para as 700 questões de tipos novos do 4º bimestre, que estão em rascunho: 9A1.5 a 9A1.8, 9A2.4, 9A2.5, 9E1.1, 9E1.3, 9E2.2, 9E2.3, 9G1.1, 9G2.1, 9G2.2 e 9G2.8.
2. Revisões com o Gemini: ver "Fila de revisão" em `materiais/planejamento-2027.md` (tipos novos do 3º e do 4º bimestre, 5 lotes da OLITEF, textos do "Avisar erro", do painel novo e da Revisão com código).
3. Testes no celular: `materiais/o-que-fazer-agora.md`.
4. Antes de a turma começar: questões e textos da primeira avaliação; preços e nomes dos temas e símbolos da Loja.
5. Antes da primeira nota de participação: atividades no papel para quem não autorizar o app (mesmo valor).

**Fevereiro de 2027 (não propor antes):** diagnóstica (22 questões do 1º bimestre), calendário escolar e datas da liberação (`calendario.json` ainda é o exemplo), projetos do Firebase e teste da nuvem em 2 celulares.

**Depois de um mês de uso:** `node ferramentas/analisar-questoes.mjs <pasta-das-exportações>`, e olhar quais telas e prêmios a turma usa de verdade.

**Guardado para o futuro (só com ordem do professor):** visual Arquipélago, a desenvolver depois que as pendências do app acabarem; modelos de documentos; equipes (dependem do Firebase); Etapa 13; agentes no Antigravity (`GEMINI.md`).

**Pendência técnica pequena:** alguns testes de tela ainda usam espera de tempo fixo (`waitForTimeout`) e podem falhar com a máquina cheia.
