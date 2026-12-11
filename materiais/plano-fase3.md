# Plano da Fase 3: app do aluno por habilidades (validado em 10/12/2026)

**Fase 3 concluída em 11/12/2026 (partes 3a a 3i, versão 1.4.0; decisões de implementação em `REFERENCIA.md`, "Fase 3 concluída").** **Validado pelo professor em 10/12/2026: as 6 recomendações da seção 3 foram aceitas.** **Parte 3a feita (10/12/2026):** `publicar-conteudo.mjs` copia o conteúdo para `app-matematica-9ano/js/data/2027/`; banco local versão 2 (só soma tabelas; as telas de hoje continuam com os blocos); respostas e sessões antigas ganham a habilidade; versão 1.3.9.

Base: `planejamento-2027.md` (seções 1, 2, 7 e 8), `plano-fase1.md` (formato em `conteudo-2027/`) e `schema-2.0.md`.

**O que a Fase 3 entrega:** o app do aluno deixa de andar em 10 blocos e passa a andar pelas **habilidades liberadas**:
missão diária de 8 questões, avanço misto (reforço, prática, dominada), revisão espaçada (1, 3, 7 e 21 dias), medalhas,
os três formatos de questão (múltipla escolha, numérica digitada, verdadeiro ou falso) com figura, lições em telas,
mapa do ano, diagnóstica no app e **exportação no 2.0**. Simulados ficam na Fase 4; o painel que libera e importa, na Fase 5.

## 1. O que já existe e será reaproveitado

- Conteúdo no formato novo em `conteudo-2027/` (154 questões em 8 habilidades do 1º bimestre, 3 lições provisórias) e o leitor `ferramentas/conteudo/`.
- No app: corrigir resposta digitada (`resposta-numerica.js`), 25 moldes de figura (`js/figuras/`), montador do 2.0 (`montador-2.js`),
  XP, nível, moedas, streak e freeze (`gamification.js`, `streak.js`), visual novo V1 a V3.
- Saem de uso: blocos, avanço de bloco por semana e exportação 1.0 (o painel continua lendo arquivos 1.0 antigos).

## 2. Partes (uma por vez, cada uma revisável)

| Parte | O que entrega | Como se confere |
| :--- | :--- | :--- |
| 3a | **Conteúdo 2027 dentro do app:** script `publicar-conteudo.mjs` copia `conteudo-2027/` para o app, um arquivo por bimestre; banco local versão 2 (habilidades, domínio por habilidade, fila de revisão); quem já tem o app guarda XP, streak e respostas (bloco vira habilidade pelo encaixe) | testes + `verificar.mjs` |
| 3b | **Motor de domínio e medalhas** (função pura): últimas 10 respostas, situação reforço / prática / dominada, bronze, prata e ouro | testes |
| 3c | **Revisão espaçada** (função pura): erro volta em 1 dia; acerto na revisão avança 1 → 3 → 7 → 21; a mais atrasada primeiro | testes |
| 3d | **Liberação e missão do dia** (funções puras): lê `calendario.json` ou o código digitado; monta as 8 questões (até 3 de revisão, resto da habilidade atual, mais fáceis no reforço) | testes |
| 3e | **Tela da questão nos 3 formatos:** teclado numérico para a digitada, botões V e F, figura SVG no enunciado | E2E + fotos claro/escuro |
| 3f | **Lição em telas:** várias telas curtas, exemplo resolvido, exercício guiado no meio, ficha-resumo que o aluno reabre | E2E + fotos |
| 3g | **Tela inicial nova:** mapa do ano (habilidades por bimestre, abertas e fechadas), medalhas, treino livre e desafio do dia | E2E + fotos |
| 3h | **Diagnóstica no app:** 2 questões por habilidade do bimestre, ao liberar o bimestre; define o ponto de partida | testes + E2E |
| 3i | **Exportação 2.0 de verdade e troca de celular:** exportar no 2.0, abrir o último JSON no celular novo e voltar de onde parou; E2E e modo avião refeitos | E2E + offline + celular |

Cada parte sobe `content_version` e `VERSAO` do `sw.js` quando mexer no app. O professor testa no celular ao fim de 3e, 3g e 3i.

## 3. Regras que faltam fechar (recomendações para o professor decidir)

1. **Onde fica o conteúdo:** `conteudo-2027/` continua sendo a **única fonte** (é ali que se edita e revisa); o app recebe uma cópia
   gerada pelo script da parte 3a, e o `verificar.mjs` acusa se a cópia ficar velha. Recomendo **sim** (mesmo jeito da ficha de revisão).
2. **Celular que já tem o app de 2026 (o seu, de teste):** converter os dados na atualização, como o painel já faz com arquivos 1.0.
   Recomendo **sim**: custa pouco, porque o conversor já existe e foi testado.
3. **Verdadeiro ou falso no domínio:** vale **meia questão** (conta 0,5 no total e 0,5 no acerto), porque o chute acerta metade das vezes.
   Recomendo **sim**.
4. **Liberação antes do painel ficar pronto (Fase 5):** o app já lê `calendario.json` e o código curto; até a Fase 5, um calendário
   de exemplo com o 1º bimestre aberto, escrito à mão. Recomendo **sim**.
5. **Itens da seção 8 do planejamento** (letra maior, alto contraste, leitura em voz alta, trilha adaptada, celular compartilhado,
   missão de férias): ficam **para a Fase 8**, depois de o núcleo funcionar; o arquivo 2.0 já tem lugar para eles.
   Recomendo **sim**; se algum for indispensável no 1º dia, o professor diz qual e ele entra como parte 3j.
6. **Pouco conteúdo por enquanto:** só 8 das 11 habilidades do 1º bimestre têm questões (algumas com 2 a 6). O app funciona assim
   mesmo (habilidade sem questão aparece no mapa como "em breve"); as 50 por habilidade vêm na Fase 7. Só para ciência.
