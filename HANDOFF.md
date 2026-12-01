# HANDOFF — App de Matemática 9º Ano

Leia isto antes de mexer no código. A especificação completa (v3.0) está em `ESPECIFICACAO.md` e é a fonte de verdade;
aqui estão o estado atual e o que falta.
Detalhes (mapa do código, decisões, formato do conteúdo, histórico, ideias futuras): `REFERENCIA.md`, só por trecho com `ferramentas/buscar.mjs`.

## Estado atual

| Parte | Situação |
| :--- | :--- |
| `app-matematica-9ano/` (PWA do aluno) | **Funciona.** `tests/e2e-aluno.mjs` (19 verificações) cobre cadastro, missão, retomada, lição, desafio, exportação, freeze/streak e avanço de bloco. |
| Conteúdo (`content_version` 1.3.2) | **Completo: 10 lições + 150 questões** em 3 lotes (blocos 1–3, 4–6, 7–10). Contas conferidas. Toda alternativa errada tem o seu motivo. Letras certas equilibradas (A 38, B 38, C 37, D 37). Frações em `<span class="frac">`. |
| `materiais/avaliacao-diagnostica.md` | Avaliação diagnóstica Pré (Versão A) e Pós (Versão B), 20 questões SAEB, com gabarito. Gabarito conferido e redistribuído (5 A, 5 B, 5 C e 5 D em cada versão; "Todos/Todas..." fica sempre em D). É material de papel, o app não usa. |
| Ícones PNG do PWA | Gerados a partir de `icons/icone.svg`. |
| `painel-professor-9ano/` | **Completo (partes 3.1 a 3.7) e testado:** 5 cards na aba Painel (o 5º é a taxa de exportação da semana), validador, importação com desfazer, aba Painel, detalhe do aluno, relatórios CSV/PDF, configurações, aba Documentos e instalável. |
| Testes automatizados | E2E (Playwright): `tests/e2e-aluno.mjs`, `e2e-offline.mjs`, `e2e-painel.mjs`, `e2e-instalavel.mjs`. Unitários (`node --test`): 65 no app, 28 no painel, 11 em `ferramentas/`. |

## Motores (ferramentas/)

- `verificar.mjs`: regra dos 300 linhas, `ARQUIVOS` do `sw.js` e testes unitários. Exceções de tamanho ficam na constante `EXCECOES`.
- `gerar-snapshots.mjs` + `simulador.mjs`: alunos fictícios ("Aluno Teste NN", RA 900001 em diante) simulados com as regras reais do app; mesma semente, mesmos arquivos. Em `problemas/`: 9 arquivos com defeito (JSON quebrado, schema errado, turma diferente e 3 avisos leves).
- `buscar.mjs`: buscador de linhas para não ler arquivos grandes inteiros (padrão, intervalo, `--id` de questão/bloco, `--resumo`). Uso em "Comandos úteis" do `CLAUDE.md`.
- `conferir-calculo.mjs`, `conferir-teoria.mjs`, `conferir-diagnostica.mjs`, `conferir-versoes.mjs` e `conferir-estrutura.mjs`: conferidores de conteúdo (gabarito, padrão da seção 2.2, avaliação diagnóstica, versões/ficha em dia e formato das questões). O `verificar.mjs` roda os cinco.

## Próximos passos (só o que está aberto)

1. **Revisão pedagógica conjunta: concluída nos 10 blocos** (motivo de cada alternativa errada em `explicacao_alternativas`, distratores sem erro claro trocados por erros reais, enunciados corrigidos). Falta só o professor testar no celular e apontar o que quiser ajustar. Ficha: `materiais/revisao-conteudo.md` (não ler inteira).
2. **Distratores (aguardando o professor):** `materiais/proposta-distratores.md` troca 1 distrator em 26 questões para a correta não ficar quase sempre no meio (hoje: menor 22, 2º menor 52, 2º maior 32, maior 25; com a proposta, 33/33/33/32). Professor marca o que aprova; depois aplicar, regerar a ficha, subir versão para 1.3.3 e rodar `verificar.mjs`.
3. **Rituais e survey:** `materiais/rituais-semanais.md` revisado e aprovado pelo professor (concluído).
4. Itens só quando o professor pedir (ver `CLAUDE.md` e "Ideias futuras" em `REFERENCIA.md`): modelos de documentos (ano que vem) e fluxo com outra IA.

## Observações sobre o conteúdo

- Quando o conteúdo mudar: subir `content_version` em `blocos.json` e `VERSAO` em `sw.js`.
- **Lições liberadas desde o início:** a trilha mostra o botão "Lição" em todos os blocos. A prática (missões) continua presa ao bloco da semana, que avança em 7 dias ou com 20 questões e 80% de acerto.
- Ao pedir conteúdo novo a outra IA, exigir que a resposta certa varie entre A, B, C e D (ela tende a colocar tudo em A).

## Git

Branch de trabalho: `ccr-ab0b94ca-7p89bs`. Não há servidor nem build; qualquer hospedagem estática (ex.: GitHub Pages) serve.
