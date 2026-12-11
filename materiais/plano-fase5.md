# Plano da Fase 5: painel por habilidades (11/12/2026, feito)

**O professor pediu para fazer de 5a a 5f de uma vez (11/12/2026): as 7 recomendações da seção 3 foram seguidas.**
**Feito no mesmo dia:** partes 5a a 5f, painel `painel-v1.3.0`; decisões de implementação em `REFERENCIA.md` ("Fase 5 concluída").

Base: `planejamento-2027.md` (seções 2 e 4), `schema-2.0.md`, `plano-fase3.md` (liberação) e `plano-fase4.md` (código do simulado).

**O que a Fase 5 entrega:** o painel do professor passa a trabalhar por habilidades, como o app do aluno de 2027:

- **Importa o arquivo 2.0** (e continua aceitando o 1.0, convertido ao entrar).
- **Liberação:** o professor escolhe o que abre e quando; o painel gera o `calendario.json` e o código curto `L-XXXX`.
- **Simulados:** tela que monta o código `S-XXXX-XXXX` (substitui o script) e mostra o resultado de cada simulado.
- **Relatórios:** domínio por habilidade e por aluno, e distrator mais escolhido de cada questão.

## 1. O que já existe e será reaproveitado

- Validador 1.0 e 2.0, conversor 1.0 → 2.0 e aviso de domínio incoerente (`js/import/`, Fase 2).
- Importação em lote com "fica a exportação mais recente" e desfazer (`batch-processor.js`, `undo-manager.js`).
- No app: `codigoLiberacao()` (`js/motor/liberacao.js`) e `criarCodigoSimulado()`/`montarSimuladoCodigo()` (`js/motor/codigo-simulado.js`).
- Contagem de distratores do `ferramentas/analise-distratores.mjs` (mesmas regras: errada mais escolhida e alternativa que nunca sai).

## 2. Partes (uma por vez, cada uma revisável)

| Parte | O que entrega | Como se confere |
| :--- | :--- | :--- |
| 5a | **Conteúdo e motores no painel:** o `publicar-conteudo.mjs` passa a copiar também para `painel-professor-9ano/js/data/2027/`; cópia de `liberacao.js` e `codigo-simulado.js` em `js/compartilhado/`; o `conferir-versoes.mjs` acusa cópia diferente da do app | testes + `verificar.mjs` |
| 5b | **Banco do painel por habilidade e importação do 2.0:** tabelas novas (domínio por habilidade, resumo das respostas, liberação do aluno); respostas com habilidade, tipo, origem e letra; sessões com tipo e código. Arquivo 1.0 é convertido e guardado como 2.0. Desfazer e backup continuam funcionando | testes + E2E (1.0 e 2.0 importam) |
| 5c | **Aba Liberação:** as 59 habilidades por bimestre, na ordem do ano; o professor marca até onde abre e a data de cada uma; botões "Baixar calendario.json" e o código `L-XXXX` em letra grande para o quadro; passo a passo de publicar | testes + E2E + fotos |
| 5d | **Aba Simulados:** escolher bimestre, habilidades e quantidade; o painel sorteia a semente, mostra o código grande e a lista da prova (para conferir ou imprimir); cada código fica guardado com um nome ("Simulado bimestral 1") | E2E: o código do painel monta a mesma prova que o app |
| 5e | **Resultados por habilidade:** tabela turma × habilidade (domínio médio e quantos em reforço, prática e dominada); detalhe do aluno por habilidade; resultado de cada simulado por aluno e por habilidade; cards da aba Painel ajustados | testes + E2E com os alunos fictícios 2.0 |
| 5f | **Distratores e fechamento:** por questão, a errada mais escolhida e a alternativa que nunca sai; relatórios CSV/PDF por habilidade; E2E refeitos, `verificar.mjs` verde, versão nova do painel | E2E + fotos claro/escuro |

Cada parte que mexe no painel sobe a `VERSAO` do `sw.js` dele e põe arquivo novo em `ARQUIVOS`. O app do aluno não muda nesta fase
(só o `calendario.json`, quando o professor publicar o gerado pelo painel).

## 3. Regras para o professor decidir (com recomendação)

1. **Conteúdo no painel por cópia:** o painel tem a sua própria cópia das questões e dos dois motores de código, feita pelo
   script de publicação (nunca à mão). Assim funciona offline e não depende do endereço do app. Recomendo **sim**.
2. **Liberação sempre na ordem do ano:** o professor abre "até a habilidade X", com a data de cada uma. Motivo: o código curto
   `L-XXXX` só guarda **quantas** habilidades estão abertas, na ordem do ano; abrir fora de ordem faria o código e o calendário
   discordarem. Para abrir outra antes, muda-se a ordem do ano (Fase 0). Recomendo **sim**.
3. **Publicar o calendário:** o painel baixa o `calendario.json`; o professor envia ao GitHub pelo site (passo a passo em
   `materiais/publicacao.md`) ou pede numa sessão do Claude. No mesmo dia, o código `L-XXXX` no quadro resolve para quem estiver
   sem internet. Recomendo **sim**.
4. **O painel passa a ser só por habilidade:** as telas por bloco (domínio do bloco, bloco atual) saem; arquivo 1.0 entra
   convertido. Ainda não há turma usando, então nada real se perde. Backup antigo do painel (versão 1) é recusado com aviso
   claro. Recomendo **sim**.
5. **Faixas de domínio iguais às do app:** abaixo de 50% reforço, de 50% a 79% prática, 80% ou mais com 20 questões dominada,
   com cor por faixa na tabela turma × habilidade. Recomendo **sim**.
6. **Resultado do simulado ligado ao nome:** o painel guarda cada código que gerou (nome, data, habilidades) e junta as sessões
   `simulado_codigo` dos alunos pelo código. Código digitado que o painel não gerou aparece como "simulado sem nome". Recomendo **sim**.
7. **Distratores no painel:** mostrar só as questões com aviso (errada escolhida tanto quanto a certa, ou alternativa que nunca
   sai), com no mínimo 10 respostas com letra, como o `analisar-questoes.mjs`. Recomendo **sim**.

## 4. Fora desta fase

- Férias e feriados no calendário (o streak congela): depende do calendário escolar 2027, que o professor ainda vai informar.
- Nota de participação por missões, trilha adaptada e várias turmas: organização futura (`planejamento-2027.md`, seção 6).
- Simulado SAEB completo.

Modelo recomendado: Sonnet para as partes 5a a 5f (edição de código seguindo este plano); Opus só se o banco (5b) complicar.
