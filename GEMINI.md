# GEMINI.md — Ideias Futuras e Agentes

Registro de ideias futuras para o uso de agentes Gemini neste repositório (`jrsousa12/Matematica`), complementando o trabalho descrito em `CLAUDE.md`.

## Ideias futuras

### 1. Agente Auditor Adversarial ("Vigia / Red-Team")

- **Objetivo**: atuar em paralelo e com postura oposta à de quem implementa (Claude), questionando suposições e verificando a integridade, segurança e qualidade real do projeto — mesmo quando a cobertura de testes já está em 100%.
- **Por que criar**: cobertura de 100% garante que as linhas foram executadas, mas não garante que o código seja limpo, seguro, legível ou livre de falhas lógicas e casos de borda.
- **Execução**: pode ser acionado sob demanda como subagente independente após cada lote/PR (ou futuramente integrado a um fluxo automatizado no GitHub Actions).

#### Escopo de verificação
1. **Segurança e integridade**
   - Uso de `innerHTML` ou interpolação de HTML com dados dinâmicos (risco de XSS).
   - Validação de entrada/saída na importação e exportação de JSON.
   - Leitura/escrita e recuperação de erros em `localStorage`.
   - Consistência e riscos de cache antigo no Service Worker (`app-matematica-9ano/sw.js`).
2. **Qualidade real dos testes**
   - Testes que apenas passam pelas linhas para bater 100% sem asserções fortes.
   - Mocks excessivos que escondem bugs reais de integração.
   - Casos de borda não verificados (valores negativos, nulos, vazios, limites de escala, offline).
3. **Qualidade de código e sintaxe**
   - Funções longas, acoplamento excessivo ou duplicação entre app e painel.
   - Tratamento silencioso de erros (`catch` vazio) e promessas sem tratamento.
   - Variáveis, imports ou ramos de código mortos e sintaxe inconsistente ou frágil.
   - Respeito ao limite de 300 linhas por arquivo `.js`/`.css`.
4. **Lógica matemática e regras pedagógicas**
   - Conferência de gabaritos, fórmulas, arredondamentos e sinais.
   - Estados inválidos no progresso do aluno, sequência, ranking, simulados e jogos.

#### Regras de atuação do vigia
- Atuar sempre **somente leitura** na primeira passada (reportar antes de alterar código).
- Pensar como "hacker / advogado do diabo": tentar quebrar cada fluxo antes de aprovar.
- Não elogiar nem inflar o relatório; listar apenas achados concretos.
- Para cada achado, informar: **severidade** (`crítico`, `alto`, `médio`, `baixo`), **arquivo e linha**, **problema real**, **como reproduzir** e **sugestão objetiva de correção**.

#### Status
- Planejado como ideia futura (ainda não criado como skill nem como workflow automatizado).
- Onde criar (decisão do professor, 17/12/2026): como agente no **Antigravity** (Google), lendo este `GEMINI.md`. Ideia futura: não iniciar sem o professor pedir. Registro também em `REFERENCIA.md`, "Ideias futuras".
