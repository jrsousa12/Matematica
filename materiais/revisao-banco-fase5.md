# Retrato do banco de questões (Fase 5 do plano de revisão, 17/12/2026, só leitura)

Banco publicado: **1.126 questões em 59 habilidades** (`conteudo-2027/questoes/`). Nada foi alterado.
Este relatório fica num arquivo próprio porque `materiais/revisao-conteudo-2027.md` é gerado por programa e seria apagado.

## 1. `analisar-questoes.mjs`

- Ainda **não há respostas de alunos de verdade**. O comando rodou com os alunos fictícios de `ferramentas/saida/snapshots-2.0/`,
  que só servem para testar o motor. As taxas de acerto que ele mostra **não dizem nada sobre as questões**.
  Ele vale a partir do primeiro mês de uso da turma (já está no `HANDOFF.md`).
- **Defeito achado no motor dos distratores** (`ferramentas/analise-distratores.mjs`, função `certaGravada`): ele lê a resposta
  certa só do campo `correta`. Nas questões **numéricas** a certa está em `resposta` (aparece "certa undefined"); no
  **verdadeiro ou falso**, a certa é `true`/`false`, mas o app grava "V"/"F". Resultado: essas questões aparecem com
  **0% de acerto e "distrator forte" sem ser verdade** (12 avisos falsos na rodada de hoje, ex.: 9N1.1_q055, 9N1.7_q070).
  **Correção proposta (pequena, com teste):** usar `resposta` nas numéricas (comparando pelo valor, para "1/2" e "0,5"
  contarem igual) e trocar `true`/`false` por "V"/"F". Não corrigi porque esta fase é só leitura: espera o "pode corrigir".

## 2. Dificuldade nas 48 habilidades com 15 questões

| Fácil / média / difícil | Habilidades |
| :-: | :--- |
| **5 / 6 / 4** (25) | 9A1.1, 9A1.2, 9A1.3, 9A1.4, 9A2.1, 9A2.2, 9A2.3, 9E1.2, 9E1.4, 9E1.5, 9E2.1, 9E2.4, 9G1.10, 9G1.4, 9G1.5, 9G1.6, 9G1.9, 9G2.3, 9M2.1, 9M2.2, 9M2.3, 9N1.10, 9N1.3, 9N1.6, 9N2.2 |
| **5 / 5 / 5** (23) | 9A1.5, 9A1.6, 9A1.7, 9A1.8, 9A2.4, 9A2.5, 9E1.1, 9E1.3, 9E2.2, 9E2.3, 9G1.1, 9G1.2, 9G1.3, 9G1.7, 9G1.8, 9G2.1, 9G2.2, 9G2.4, 9G2.5, 9G2.6, 9G2.7, 9G2.8, 9M2.4 |

**Nenhuma desequilibrada.** O 5/6/4 é o padrão da especificação (seção 2.2) e o 5/5/5 é a meta do plano do Gemini;
os dois servem. Os rótulos ainda são a opinião de quem escreveu: a confirmação vem com os dados da turma (seção 1).

## 3. Conferência das contas: candidatas a ganhar `conta`

O número do plano (79, ou 7%) conta só o campo `conta`. O `conferir-calculo.mjs --2027` confere hoje **233 questões**
(44 pelo resolvedor automático, 181 por solução escrita em `ferramentas/calculo/solucoes.mjs`, 8 por leitura), mais as 87 de
V/F e as 6 de ordenar, ligar e análise do erro pela explicação. **800 ficam sem conferência por programa.**

Dessas 800, **441 têm resposta que é um número** e podem ganhar `conta`: **104 numéricas** (o aluno digita; gabarito errado
aqui é o caso mais injusto) e **337 de múltipla escolha** com a certa numérica.

Por habilidade (as que mais têm): 9N2.4 16 · 9N1.7 15 · 9N1.9 14 · 9A2.2, 9E1.5, 9E2.4, 9G1.10, 9G2.4, 9G2.5, 9G2.6, 9M2.2 e 9N2.2 13 cada ·
9A2.5, 9N1.1 e 9N1.10 12 · 9A1.1, 9G1.5 e 9M2.3 11 · 9A1.3, 9A2.1, 9A2.3, 9G1.8, 9M2.1 e 9N1.11 10 · demais até 9.

**Sugestão de ordem:** (1) as 104 numéricas; (2) as múltipla escolha do 1º bimestre; (3) o resto por bimestre.
É trabalho de motor: um programa propõe a conta a partir da explicação e o conferidor diz se bate (o professor não precisa ler as contas que batem).

## 4. Figuras: prioridades

Hoje só **3 questões têm figura** (b06_q01, b06_q05 e 9N1.7_q001, todas de fração em barra). Nas 465 questões de geometria,
medidas e estatística, **303 falam de um desenho, sólido, gráfico ou tabela**.
**Nenhuma ficou impossível de responder:** onde o enunciado diz "abaixo", é sobre as alternativas, e os gráficos vêm descritos
no texto (ex.: "Jan (12 m³), Fev (14 m³)..."). Mesmo assim, ler um gráfico **desenhado** é o que a prova cobra.
Os moldes necessários **já existem** no motor de figuras (`ferramentas/figuras/`).

| Prioridade | Onde | Por quê | Molde |
| :-: | :--- | :--- | :--- |
| 1 | 9E1.2, 9E2.1 e 9E2.2 (40 questões com gráfico ou tabela descritos) | A habilidade é ler o gráfico; hoje o aluno lê só o texto | `grafico_colunas`, `grafico_linhas`, `grafico_setores`, `tabela` |
| 2 | 9G2.6 e 9G2.5 (Tales e semelhança, 26), 9G1.7 (15) | Retas paralelas e transversais descritas por palavras são difíceis de imaginar (ex.: 9G2.6_q009, "ampulheta") | `tales`, `semelhantes`, `paralelas_transversal` |
| 3 | 9G1.3 (planificações, 14), 9G1.2 e 9G1.9 (sólidos) | Ex.: 9G1.3_q011 descreve a planificação em palavras | `planificacao`, `solido` |
| 4 | 9G2.4 (Pitágoras), 9G2.3 e 9G1.5 (triângulos), 9G1.1 (transformações no plano) | Ajuda, mas o texto já basta | `pitagoras`, `triangulo`, `plano_cartesiano` |
| 5 | 9M2.2, 9M2.3 e 9M2.4 (áreas e volumes, 38) | Ajuda a ver a figura medida | `retangulo`, `malha_quadriculada`, `solido` |

Observação: das 9E1, só a 9E1.2 tem gráfico; 9E1.1, 9E1.3, 9E1.4 e 9E1.5 são de conceitos (variáveis, pesquisa) e não pedem figura.
**Sugestão de piloto:** 10 questões da prioridade 1, desenhadas pelo motor, com a folha de revisão (`figura.mjs folha`) para o professor aprovar antes de passar às outras.
