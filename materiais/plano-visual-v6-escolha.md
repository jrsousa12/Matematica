# Plano V6: o aluno escolhe o visual (A, B ou C)

> **25/12/2026: o visual C, Caderno de campo, foi excluído por ordem do professor.** Este plano fica só como história.

Ideia do professor (11/12/2026), depois de ver as pranchas da V6.0: em vez de escolher uma direção, o app
tem **as três** e o **aluno escolhe** no começo, com prévia, e pode trocar depois em Configurações.
Complementa `plano-visual-v6.md` (as partes V6.1 a V6.11 continuam, agora feitas nas três direções).

## 1. Como fica para o aluno

**Primeira vez (depois do nome e da turma):**

1. Tela "Escolha o seu visual": três cartões grandes, um por visual, com nome e uma imagem:
   **Constelação** (céu e estrelas), **Caderno de campo** (papel, adesivos), **Arquipélago** (ilhas e tesouro).
2. Tocar num cartão **marca** o cartão (ainda não escolhe). De baixo **sobe uma gaveta de prévia** e a tela de
   seleção sobe junto, ficando visível o cartão marcado.
3. A gaveta mostra **4 telas de dentro do app** naquele visual, lado a lado, passando com o dedo:
   Início, Questão, Acertou (correção) e Mapa. São telas de verdade em miniatura, com dados de exemplo,
   e não fotos (assim a prévia fica sempre igual ao app).
4. Na gaveta, dois botões: **"Ver outro"** (a gaveta desce e a aluna volta aos três cartões) e
   **"Escolher este"** (confirma e entra no app já com o visual).
5. Dá para ir e voltar quantas vezes quiser antes de confirmar.

**Depois, a qualquer momento:** Configurações > **Visual do app** abre a mesma tela, com o visual atual marcado.
Trocar o visual **não muda nada do estudo**: XP, moedas, sequência, respostas e revisões continuam iguais.
Só muda a aparência.

## 2. Configurações

Hoje os ajustes (tamanho da letra) ficam num cartão do Perfil. Com o visual, o som, as animações e o alto
contraste, vira uma tela própria, **Configurações**, aberta por um botão de engrenagem no alto do Perfil.
Itens: Visual do app, Som (ligado por padrão), Animações, Tamanho da letra, Alto contraste.
A barra de baixo continua com 4 botões (Início, Mapa, Loja, Perfil).

## 3. Como funciona por dentro (resumo técnico)

- **Um só app, três roupas.** As telas têm a mesma estrutura nos três visuais. O que muda:
  - cores e medidas (`tokens.css`, um bloco por visual);
  - letras, fundos e enfeites (um arquivo CSS por visual: `tema-ceu.css`, `tema-caderno.css`, `tema-ilhas.css`);
  - ícones e desenhos (um conjunto SVG por visual);
  - algumas palavras, por um dicionário pequeno: "Loja", "Papelaria" ou "Mercado";
    "Voltar ao céu", "Fechar o caderno" ou "Voltar à ilha".
- O visual é uma marca na página (`data-visual="ceu|caderno|ilhas"`) e as regras valem para **qualquer bloco
  com essa marca**, não só a página inteira. É isso que permite a prévia mostrar os três visuais na mesma tela.
- A escolha fica guardada no aparelho, como o tamanho da letra. O app abre sem internet nos três visuais
  (os três entram na lista do `sw.js`).
- Visual padrão, se a aluna pular a escolha: Constelação.

## 4. Custo e prazo (importante)

Fazer três visuais custa mais do que fazer um. Para não triplicar o trabalho:

- **Uma estrutura e três roupas:** cada tela é feita uma vez e vestida três vezes. A estimativa é cerca de 1,5 a 2
  vezes o trabalho de um visual só, e não 3.
- Cada parte (V6.2 a V6.5) sai **já nos três visuais**, com fotos dos três para o professor.
- O "essencial antes da turma" (V6.0 a V6.5) fica maior. Se o prazo apertar, a alternativa é lançar com os três
  visuais no essencial (Início, Questão, correção, Resultado, Lição) e deixar Mapa ilustrado, Loja e níveis de
  cada visual para as atualizações do 1º bimestre, como já estava previsto.

## 5. Partes novas e mudanças nas partes

| Parte | O que muda |
| :--- | :--- |
| **V6.0b Prancha da escolha** | Desenhar a tela "Escolha o seu visual" com a gaveta de prévia e a tela Configurações (pranchas 14 e 15) |
| V6.1 Guia visual | Guia das três roupas, lado a lado |
| V6.2 Fundação | Marca `data-visual`, três blocos de cores, três conjuntos de letras e ícones, dicionário de palavras, preferência guardada |
| **V6.2b Escolha e Configurações** | A tela de escolha com prévia, a tela Configurações e a troca de visual (com teste ponta a ponta) |
| V6.3 a V6.10 | Cada tela nos três visuais |
| V6.11 Teste com alunos | Inclui: a escolha ficou clara? Alguém trocou de visual? |

## 6. Ligação com a Loja

Os três visuais são **de graça** e a aluna escolhe à vontade. Os "temas" da Loja passam a ser **variações dentro
de cada visual**, como já aparece nas pranchas: Céu Aurora (Constelação), Folha rosa (Caderno), Ilha tropical
(Arquipélago). Quem troca de visual não perde o que comprou: a variação volta quando ela volta ao visual.

## 7. Decisões do professor

1. **Configurações:** engrenagem no alto do Perfil (recomendado) ou um 5º botão na barra de baixo?
2. **Prévia:** as 4 telas propostas (Início, Questão, Acertou, Mapa) servem?
3. **Painel do professor:** mostrar qual visual cada aluno escolheu (entra na exportação) ou não precisa?
4. **Loja:** de acordo com os temas da Loja virarem variações dentro de cada visual (item 6)?
5. **Prazo:** fazer os três visuais em todo o essencial, aceitando o trabalho maior (item 4)?

## 8. Ordem combinada com o professor (11/12/2026): um visual agora, os outros dois depois

**Etapa 1, a partir de hoje: só a Constelação (A).** O app sai com um visual, mas já preparado para receber os outros.

| Passo | O que faz |
| :--- | :--- |
| 1. V6.1 Guia visual A (aprovado 11/12; `guia-visual-constelacao.md`) | Letras, cores, ícones, botões, cartões e animações da Constelação, numa página para o professor aprovar |
| 2. V6.2 Fundação (feita 11/12, versão 1.6.0) | Marca `data-visual`, bloco de cores "ceu", letras dentro do app, fundo de céu e folha, ícones SVG, dicionário de palavras. **Os lugares de B e C ficam prontos e vazios** |
| 3. V6.2b Configurações | Tela própria pela engrenagem do Perfil (som ligado, animações, letra, alto contraste). O item "Visual do app" só aparece na Etapa 2 |
| 4. V6.3 Questão, correção e resultado | Na Constelação |
| 5. V6.4 Início e "antes da missão" | Na Constelação |
| 6. V6.5 Lição e ficha | Na Constelação; define o formato das lições da Fase 7 |

**Etapa 2, quarta-feira 16/12/2026 à noite, depois das 19h (quando os limites de uso do professor renovam; lembrete agendado para 19h15): Caderno (B) e Arquipélago (C).**

| Passo | O que faz |
| :--- | :--- |
| 7. Visual B | Guia curto e "roupa" do Caderno nas telas que já existem (bloco de cores, letras, fundo, ícones, palavras) |
| 8. Escolha do visual | Prancha 14 e depois a tela "Escolha o seu visual" com a gaveta de prévia (4 telas), no cadastro e em Configurações; teste ponta a ponta |
| 9. Visual C | "Roupa" do Arquipélago nas mesmas telas, já entrando na escolha |

**Regras da divisão:**
- B e C só "vestem" telas que já estão prontas na A. Se a Etapa 1 não terminar até quarta, termina-se a A primeiro.
- Quem já usa o app fica na Constelação; quando B e C chegarem, aparece uma vez o aviso "Novos visuais: quer conhecer?". (✅ 17/12/2026, app 1.42.0)
- Respostas provisórias às decisões da seção 7 (o professor pode mudar): engrenagem no Perfil; prévia com Início,
  Questão, Acertou e Mapa; painel mostra o visual de cada aluno (✅ 17/12/2026, app 1.43.0, painel 1.10.0);
  temas da Loja como variações dentro de cada visual; essencial nos três visuais.
