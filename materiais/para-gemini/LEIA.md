# Para o Gemini: o que vale a pena produzir fora e trazer pronto

> **Dificuldade (regra do banco inteiro, 18/12/2026): a cada 15 questões, 8 fáceis, 4 médias e 3 difíceis.**
>
> **Antes de produzir questões ou lições, leia `materiais/para-gemini/LEIA-AQUI-ANTES-DE-PRODUZIR-QUESTOES.md`** (erros do primeiro lote, o que ainda falta e lista de conferência).

Contexto: app de Matemática do 9º ano (PWA, JavaScript puro, sem build), do professor-autor. Repositório: github.com/jrsousa12/Matematica.
O Gemini pode ler o repositório, mas **leia só o que cada tarefa pede** (indicado abaixo). Não tente ler tudo.
Regras gerais: português do Brasil, linguagem simples para alunos de 14 anos, **sem emojis**, matriz SAEB/BNCC do 9º ano (`materiais/habilidades.json`).
Nada do que o Gemini entregar vai direto ao app: o professor revisa, e o Claude Code encaixa e roda os conferidores.

## 1. Questões (já tem caminho pronto — o mais vantajoso)
- **Pedido pronto:** `materiais/pedidos-gemini/<habilidade>.md` (um por habilidade). Entregar **só o JSON**, 20 questões, no formato do pedido.
- **Questões com imagem (Fase 6):** instruções completas, com o padrão das imagens SVG e a entrega em `.zip`, em `materiais/para-gemini/FASE6-QUESTOES.md` (anexar a prancha de referência).
- **Volta:** salvar a resposta em arquivo e o Claude Code roda `node ferramentas/receber-lote.mjs resposta.json --habilidade <código>`. Os conferidores acusam conta errada e formato errado.
- Ler antes: o pedido da habilidade e 3 questões parecidas em `conteudo-2027/questoes/` (para copiar o tom e o nível).

## 2. Textos de estudo (conteúdo do professor; o Gemini só rascunha)
- **Glossário (F4.2):** lista de termos do 9º ano (radical, coeficiente, hipotenusa, etc.), cada um com definição de 1 a 2 frases, 1 exemplo numérico e a habilidade ligada. Primeiro entregar **só a lista de termos** para o professor aprovar; depois os textos.
- **Curiosidades (F4.5):** 60 fatos curtos (até 2 frases), verdadeiros e conferíveis, cada um ligado a uma habilidade ou bimestre. Citar a fonte de cada um.
- **Mitos ou verdades (F8.5):** 40 afirmações com resposta e explicação de uma frase (erros comuns de alunos, ex.: "a raiz de 16 é 8").
- **Lições novas:** formato V6.5 em `conteudo-2027/licoes/` (ler `9N1.5.json` como modelo e `materiais/plano-v6.5.md`). Uma lição por vez, depois `node ferramentas/conferir-licao.mjs`.
- **Formato de entrega:** JSON ou tabela em Markdown, com `habilidade` em cada item.

## 3. Lógica de jogos isolados (Etapas 8 e 9)
- Só a regra do jogo, em JavaScript puro, **sem DOM**: funções que recebem questões e devolvem estado (pontuação, próxima pergunta, fim). Máximo 150 linhas por arquivo, ES module, sem bibliotecas.
- Ler antes: `etapa-08-jogos-rapidos.md` (ou a 09), o item do jogo e `js/motor/avaliar.js` como exemplo de função pura.
- O Claude Code liga ao banco de questões, ao visual e ao salvamento.

## 3b. Revisão dos textos dos jogos rápidos (pedido do professor, 17/12/2026)
- O professor vai passar pelo Gemini a revisão dos textos propostos pelo Claude nos 6 jogos da Etapa 8. Fichas para ler: `materiais/lotes/jogo-decida.md`, `jogo-memoria.md`, `jogo-mitos.md`, `jogo-classifique.md`, `jogo-pistas.md` e `jogo-reta.md`.
- O que o Gemini confere: se cada afirmação, par, pista e resposta está **matematicamente correta**, se a linguagem serve a alunos do 9º ano, se há pista que entrega a resposta cedo demais e se os nomes dos conjuntos numéricos estão por extenso ("números reais", "conjunto dos naturais"; nunca só "reais").
- **Devolução:** lista por jogo com "item, problema, sugestão". O Claude Code aplica em `js/data/jogos-*.json`, sobe a versão e o professor dá o aprovado final. Nada muda no app sem ele.

## 4. O que NÃO vale a pena trazer
- Telas, CSS e tudo que toca Dexie, `sw.js`, rotas ou o visual: dependem do código atual e custam mais para adaptar do que para escrever aqui.
- Mudança no formato da exportação, painel e liberação por data.
- Qualquer decisão pedagógica: o professor decide.

## Como devolver
Salvar em arquivo e dizer ao Claude Code: "Item X da `materiais/para-gemini/LEIA.md`, arquivo tal". Ele confere, adapta e entrega revisado ao professor.
