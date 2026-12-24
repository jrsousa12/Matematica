# Rascunhos prontos para aprovar (Fase 3 do plano de revisão, 17/12/2026)

O que está em `conteudo-2027/rascunho/`: **159 questões** da revisão do 7º ano (6 lotes) e **4 lições**.
**Nada foi publicado.** As fichas para ler estão em `materiais/lotes/` (uma por lote e uma por lição).

## 1. Os 6 lotes de questões

| Lote | Questões | IDs | Fácil / média / difícil | `conferir-lote` |
| :--- | :-: | :--- | :-: | :--- |
| `rev7-9A2.1-aut` (regra de três, autorais) | 11 | 9A2.1_q051 a q061 | 4 / 6 / 1 | OK, 6 avisos "sem conta" |
| `rev7-9A2.1-ger` (regra de três, geradas) | 41 | 9A2.1_q062 a q102 | 14 / 13 / 14 | OK, 1 aviso (q067) |
| `rev7-9E2.4-aut` (probabilidade, autorais) | 11 | 9E2.4_q051 a q061 | 5 / 5 / 1 | OK, 6 avisos "sem conta" |
| `rev7-9E2.4-ger` (probabilidade, geradas) | 43 | 9E2.4_q062 a q104 | 15 / 14 / 14 | OK |
| `rev7-9N2.3-aut` (juros simples, autorais) | 11 | 9N2.3_q074 a q084 | 4 / 5 / 2 | OK, 6 avisos "sem conta" |
| `rev7-9N2.3-ger` (juros simples, geradas) | 42 | 9N2.3_q085 a q126 | 15 / 13 / 14 | OK |

- **IDs:** nenhum colide com o banco publicado e nenhum se repete entre os lotes.
- **Letras certas** equilibradas nos lotes gerados (3 A, 3 B, 3 C e 3 D em cada).
- **Os 19 avisos** são questões que o programa não confere sozinho (sem o campo `conta`). **Refiz as 19 à mão: todas
  as respostas certas e as explicações conferem.**
- **`analise-distratores.mjs` não se aplica aqui:** ele conta as alternativas que os alunos escolheram de verdade;
  rascunho ainda não tem resposta de aluno. Roda depois que a turma usar o app (`analisar-questoes.mjs`).
- **`conferir-calculo.mjs`** confere o banco publicado; nos rascunhos, a mesma conferência já roda dentro do `conferir-lote`.

### Pontos para o professor decidir (não são erros de conta)

| Nº | Questão | Ponto | Sugestão |
| :-: | :--- | :--- | :--- |
| 1 | 9A2.1_q067 (difícil) | Resposta certa: ônibus a **220 km/h**, velocidade irreal. | Trocar os números: "Um ônibus a 60 km/h faz uma viagem em 8 horas. Qual deveria ser a velocidade para fazer a mesma viagem em 6 horas?" (certa 80 km/h; erradas 45 km/h, 64 km/h e 480 km/h). |
| 2 | 9A2.1_q058 | Marcada como **difícil**, mas é uma regra de três direta de um passo (30 pessoas, 6 kg → 35 pessoas, 7 kg). | Mudar para **média**. |
| 3 | 9E2.4_q053 | A alternativa D "6/3" vale 2, e nenhuma probabilidade passa de 1: ninguém escolhe. | Trocar D por "3/4". |

## 2. As 4 lições

| Arquivo | ID | Título | Já existe? | `conferir-licao` |
| :--- | :--- | :--- | :--- | :--- |
| `licao-9A2.1_l02.json` | 9A2.1_l02 | Regra de três: direta e inversa | não (a 9A2.1_l01 está publicada) | OK, 7 telas |
| `licao-9E2.4_l02.json` | 9E2.4_l02 | Espaço amostral e probabilidade | não (a 9E2.4_l01 está publicada) | OK, 7 telas |
| `licao-9N1.5.json` | 9N1.5_l01 | Somar e subtrair com sinais e vírgulas | não (só as provisórias b01 a b05, b07 a b09) | OK, 7 telas |
| `licao-9N2.3_l01.json` | 9N2.3_l01 | Juros simples: capital, taxa e montante | não (só a provisória b10) | OK, 7 telas |

Nenhum ID colide com `conteudo-2027/licoes/` nem com o que o app mostra hoje.

## 3. Depois do "aprovado"

1. Questões, um lote por vez (com `--menos` para tirar alguma): `node ferramentas/aprovar-lote.mjs rev7-9A2.1-aut`
   (e os outros 5). O comando grava no banco, atualiza o app e o painel e a ficha por habilidade.
2. Lições: juntar cada uma em `conteudo-2027/licoes/<habilidade>.json` e rodar `node ferramentas/publicar-conteudo.mjs`.
3. Subir `content_version` (`blocos.json`) e `VERSAO` (`sw.js`), rodar `verificar.mjs` e os testes de ponta a ponta da lição.

Os pontos 1 a 3 da tabela acima entram antes da aprovação, se o professor aceitar.
