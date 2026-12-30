# Funcionalidades dos outros projetos, em etapas

Origem: levantamento de 11/12/2026 nos 7 outros repositórios do professor. Aqui só entra o que o app do 9º ano e o painel **ainda não têm** (o que já existe está no fim deste arquivo).
Cada etapa é um arquivo. Cada item tem um código (F1.1, F1.2…), onde ver no outro projeto, como ficaria aqui, o que mexe, o que o professor precisa decidir, tamanho e modelo indicado.

## Regras

- **Uma etapa por vez, na ordem da fila do `HANDOFF.md`** (o professor pôs todas na fila em 12/12/2026). Dentro da etapa, um item por vez (ou os itens pequenos juntos, se o professor quiser).
- **Antes do código:** plano curto do item, validado pelo professor (em especial os marcados "Decidir").
- **Prioridade:** a Etapa 2 do visual (16/12/2026) e as tarefas já abertas no `HANDOFF.md` vêm antes.
- **Regras do app valem para tudo:** sem emojis (ícones SVG em `js/ui/icones*.js`), cores só por token (`css/tokens*.css`), visual V6 (céu e folha), arquivos com até 300 linhas, arquivo novo na lista `ARQUIVOS` do `sw.js`, subir `content_version` e `VERSAO`, testes e `node ferramentas/verificar.mjs`.
- **Ao terminar um item:** marcar na tabela abaixo (✅ e data), atualizar `HANDOFF.md` e registrar decisões em `REFERENCIA.md` ("Decisões").
- **Item recusado pelo professor:** marcar ❌ na tabela, com o motivo, e não propor de novo.

## Como ver o código de outro projeto

Os repositórios são públicos. Baixar só para ler, fora do repositório (na pasta temporária da sessão):
`git clone -q --depth 1 https://github.com/jrsousa12/<repositório>.git`
Ler só o arquivo indicado (com `grep` e intervalos de linhas), nunca copiar sem adaptar ao formato daqui (Dexie, módulos, tokens, sem emojis).

| Sigla | Projeto | Repositório |
|---|---|---|
| 5A | Estude com a Clau (5º ano) | `Projeto-5-ano` |
| LB | Ler e Brincar | `Ler-e-Brincar` |
| CC | Conta Comigo | `Projeto-Sophie` |
| 8A | Animais (8º ano) | `Projeto-8-ano` |
| BIO | Biomas | `Biomas-Brasileiros` |
| OND | Ondulatória | `App-Ondulat-ria` |
| FIS | Plataforma de Física | `Projeto-Plataforma-de-Fisica` |

## Etapas (ordem sugerida; o professor pode mudar)

| Etapa | Arquivo | Itens | Situação |
|---|---|---|---|
| 1. Aplicativo essencial | `etapa-01-aplicativo.md` | 7 | ✅ concluída (todos os itens decididos; ajuste de 21/12/2026): F1.1, F1.2 e F1.3 ✅ 12/12/2026 (app 1.7.4); F1.7 ❌ (polui o topo no celular; habilidade e lição já têm X e Voltar); F1.4 ✅ 12/12/2026 (app 1.7.5; o aluno zera sozinho, com aviso e digitando ZERAR); F1.5 e F1.6 ✅ 12/12/2026 (app 1.8.0); textos revisados e aprovados pelo professor em 17/12/2026 (app 1.44.2); F2.2 ✅ 12/12/2026; F2.3 ❌ 12/12/2026 (um aluno por celular na turma; não propor de novo); F2.4 ✅ 12/12/2026 (app 1.10.0) |
| 2. Acessibilidade e perfis | `etapa-02-acessibilidade.md` | 6 | em andamento: F2.1 ✅ 12/12/2026 (app 1.9.0; só o enunciado, botão visível, ler sozinho desligado, simulado só pelo botão); F2.2 ✅ 12/12/2026; F2.3 ❌; F2.4 ✅ 12/12/2026 (app 1.10.0); F2.5 ❌ 12/12/2026 (não se aplica: alunos de 14 anos); F2.6 ✅ 12/12/2026 no painel (v1.4.0, aba Questões, sem PIN; projetor F12.6 = ideia futura). Etapa 2 concluída |
| 3. Prática: erros e revisão | `etapa-03-pratica-erros.md` | 6 | ✅ concluída 12/12/2026: F3.1 ✅ 12/12/2026 (app 1.11.0; caderno de erros no Perfil, só a revisão espaçada decide quando o erro sai). F3.2 ✅ 12/12/2026 (app 1.12.0; botão Anterior). F3.3 ✅ 12/12/2026 (app 1.13.0; refazer só os erros, sem XP e sem moedas). F3.4 ✅ 12/12/2026 (app 1.14.0; nova tentativa no treino e na lição guiada). F3.5 ✅ 12/12/2026 (app 1.15.0; 2 dicas grátis por dia, sem perder ponto). F3.6 ✅ 12/12/2026 (app 1.16.0; barra do banco de questões). **Etapa 3 concluída.** |
| 4. Estudo: apoio à lição | `etapa-04-estudo-apoio.md` | 6 | ✅ concluída 12/12/2026 (app 1.17.0): F4.1 ✅, F4.2 ✅ (textos propostos, aguardando revisão), F4.4 ✅, F4.5 ✅ (textos propostos, aguardando revisão), F4.6 ✅ (campo pronto, sem textos). **F4.3 flashcards: ideia futura** (12/12/2026) |
| 5. Prova e tempo | `etapa-05-prova-tempo.md` | 6 | ✅ concluída (12/12/2026, app 1.18.0, painel 1.5.0): F5.1 ✅ (contagem e datas das provas no painel), F5.2 ✅ (plano da véspera), F5.3 ✅ (meta extra de treino), F5.4 ✅ e F5.5 ✅ (treino relâmpago de 60 s com pausa e recorde). **F5.6 chefão ✅ 13/12/2026** (app 1.21.0). **Etapa 5 concluída.** |
| 6. Tipos de questão novos | `etapa-06-tipos-questao.md` | 7 | app e produção feitos (21/12/2026); **falta produzir questões dos tipos novos: 21 de 3.290 no banco; 11 pedidos do 1º bimestre (550 questões, 50 por pedido) prontos em 30/12/2026, esperando o Gemini** (13/12/2026, app 1.26.0): app, 6b (formato, conferidores, schema 2.1, painel) e produção (conversor, Gemini, voz) feitos; F6.7 ❌ (fica o gerador de antes, com aprovação do professor); lote de 50 questões de exemplo pronto (13/12/2026, `materiais/exemplos-tipos-novos.md`), aprovadas e publicadas (13/12/2026, app 1.28.0) |
| 7. Motivação | `etapa-07-motivacao.md` | 9 | ✅ concluída (13/12/2026): F7.1 ✅ (confete só em nível novo, habilidade dominada e recorde), F7.2 ✅ (contador a partir de 3 seguidos), F7.3 ✅ (texto curto, sem nome). F7.5 ✅ álbum (app 1.21.0), F7.8 ✅ troféus ligados ao chefão F5.6 (app 1.21.0), F7.7 ❌ descartado (13/12/2026). **Guardados (ideias futuras):** F7.4 ranking e F7.9 mascote. F7.6 ✅ cartas (app 1.27.0; textos aguardando revisão em `materiais/lotes/cartas.md`) |
| 8. Jogos rápidos (usam o banco) | `etapa-08-jogos-rapidos.md` | 9 | 🔄 plano validado 16/12/2026 (F8.2 e F8.4 ❌, já existem no app); F8.0 ✅ 16/12/2026 (app 1.30.0); F8.3 ✅ 16/12/2026; F8.1 ✅ 16/12/2026 (app 1.33.0); F8.5 ✅ 16/12/2026 (app 1.34.0); F8.7 ✅ 16/12/2026 (app 1.35.0); F8.6 ✅ 16/12/2026 (app 1.36.0); F8.8 ✅ 16/12/2026 (app 1.37.0); **Etapa 8 concluída** |
| 9. Jogos e laboratórios interativos | `etapa-09-jogos-interativos.md` | 13 | ✅ concluída 13/12/2026 (app 1.22.0, `#/labs`): F9.1 a F9.12 implementados; F9.13 ❌ fora do escopo |
| 10. Estudo: materiais extras | `etapa-10-estudo-extras.md` | 9 | ✅ concluída, menos F10.2 (código no `teste` em 28/12/2026, app 2.66.0; piloto revisado e no `main` na 3.2.0) e F10.4 (código no `teste` em 28/12/2026, app 2.67.0; 8 atividades revisadas e no `main` na 3.2.0), aprovadas pelo professor em 28/12/2026 (13/12/2026, app 1.20.0): F10.1 ✅ ficha para imprimir, F10.7 ✅ tabelas, F10.9 ✅ fonte. F10.3, F10.5, F10.6 e F10.8 ✅ 13/12/2026 (app 1.23.0, `#/extras`). Opus, futuro: F10.2 e F10.4 |
| 11. Painel: acompanhar e mandar tarefas | `etapa-11-painel-tarefas.md` | 6 | ✅ concluída 13/12/2026 (app 1.22.0, painel 1.7.0): F11.1 a F11.6 implementados |
| 12. Painel: ferramentas do professor | `etapa-12-painel-ferramentas.md` | 9 | ✅ concluída (13/12/2026, painel 1.6.0): F12.2 ✅ e F12.3 ✅ (prova impressa com gabarito à parte), F12.7 ✅ (Kahoot), F12.9 ✅ (resumo do aluno). F12.6 projetor e F12.8 prévia ✅ 13/12/2026 (app 1.22.0, painel 1.7.0). F12.4 ✅ 17/12/2026 (painel 1.11.0; só respostas rápidas, troca de aba ❌: dado novo e sinal fraco). F12.5 ❌ 25/12/2026 (relatório cifrado: atrapalha a troca de celular, risco de perder a chave, pouco ganho). F12.1 ❌ 28/12/2026 (editor de questões, por ordem do professor) |
| 13. Outros (decisões maiores) | `etapa-13-outros.md` | 6 | 💡 F13.2 (Firebase) decidida pelo professor em 25/12/2026, plano aprovado e regras de acesso (N1) e envio do app (N2) feitos em 26/12; o resto é ideia futura (13/12/2026): precisa de plano do Opus, fora da fila; só quando o professor pedir |
| Referência | `referencia-outras-materias.md` | jogos de Português, Ciências e anos iniciais (só como modelo) | — |

## Já temos (não entram)

Instalável e offline; aviso e notificação de versão nova; sair e continuar depois; botão voltar do celular; diálogos sem `alert`; rolagem até a explicação; estados especiais ("nada por aqui", sem internet); cadastro e tour; tamanho da letra; som, vibração e animações; alto contraste; tema escuro automático; temas do céu e 3 visuais; mapa com liberação; lição em telas com passo guiado; ficha-resumo (salvar como imagem); correção com o motivo de cada errada; revisão espaçada; treino adaptativo; desempenho por habilidade; níveis de dificuldade; missão do dia; simulados (mini e por código); desafio diário; XP, níveis, medalhas, conquistas e sequência com folga; moedas e Loja (dica, proteção, temas); mapa da jornada (céu); exportar e restaurar com lembrete; painel com importação e desfazer, risco, liberação, simulados, distratores, CSV/PDF e termo LGPD; teclado do computador; telas grandes.
