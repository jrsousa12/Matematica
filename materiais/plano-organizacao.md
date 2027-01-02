# Plano de organização do app

Pedido do professor em 01/01/2027: organizar, otimizar, mudar coisas de lugar e ver se tudo vale a pena. Plano aprovado no mesmo dia.

## O que a medição mostrou

- Abertura com processador 4 vezes mais lento: 6 s na primeira vez, 2 a 3 s nas seguintes. A primeira baixa 3,9 MB (comprimidos), com código e conteúdo pedidos **duas vezes** (página e service worker).
- 11 tipos de prêmio; o Perfil tem cerca de 15 blocos; o fim de uma missão pode mostrar vários prêmios seguidos.
- Códigos do professor em lugares diferentes: simulado (S-), revisão (R-), desafio (D-) e trilha (T-).
- `HANDOFF.md` e `REFERENCIA.md` com 367 KB; `CLAUDE.md` com 44 KB, lido em toda conversa.

## Decisões do professor

1. **Visual Arquipélago:** fica só no app de teste. O professor vai desenvolvê-lo depois de fechar as pendências do app.
2. **Prêmios:** juntar tudo em uma tela ("Minha coleção"), sem apagar nada. Não criar tipos novos.
3. **Questões:** parar depois do 4º bimestre. Daí em diante, só treino de OLITEF e OBMEP, para os alunos mais interessados.

## Etapas

| Etapa | O que muda | Situação |
| :--- | :--- | :--- |
| 1. Documentos | `HANDOFF.md` só com o presente; histórico em `materiais/arquivo/`; comandos em `materiais/comandos.md` | ✅ 01/01/2027 |
| 2. Velocidade | Cada arquivo baixado uma vez só; medalhas, laboratórios e jogos carregados quando a tela abre; medir antes e depois | ✅ 01/01/2027 (app 3.17.0) |
| 3. Telas | Praticar em 3 grupos (Estudar para valer, Treino rápido, Explorar); um botão "Tenho um código"; "Minha coleção"; resumo único de prêmios no fim da missão. **Prévia antes do código** | ✅ 02/01/2027 (app 3.18.0), menos o resumo de prêmios, com 4 opções para o professor escolher: https://claude.ai/artifact/GAj77N4hBbqpUZX6JCUfyA |
| 4. Painel | A mesma análise: o que usar, juntar e mudar de lugar. O painel também baixa tudo duas vezes na 1ª visita: em `sw.js`, trocar `reload` por `no-cache` | a fazer |
| 5. Fechamento | Tirar `aviso-visuais.js`, que nenhuma tela usa (conferir antes se serve ao Arquipélago); bateria completa; `main` com a ordem do professor | a fazer |

## Etapa 2: antes e depois

Processador 4 vezes mais lento, servidor igual ao do GitHub Pages (`tests/e2e-abertura-rapida.mjs`):

| | Antes (3.16.0) | Depois (3.17.0) |
| :--- | :--- | :--- |
| Baixado na 1ª visita | 3,66 MB, 411 arquivos repetidos | 2,09 MB, nenhum repetido (fora o `index.html`) |
| 1ª abertura | 3,9 s | cerca de 3,0 s |
| Aberturas seguintes | 2,8 a 3,4 s | 1,8 a 2,7 s |
| Arquivos de código lidos na abertura | 333 | 163 |

Ficou de fora: a cada versão nova o celular baixa o app inteiro de novo (cerca de 2 MB), porque o GitHub Pages marca todos os arquivos como novos a cada publicação. Dá para baixar só o que mudou com uma lista de assinaturas dos arquivos; só fazer se o professor pedir.
