# Regras de acesso do banco na nuvem (Firebase, parte N1)

Feito em 26/12/2026 e testado no emulador oficial. **Nada está ligado:** os projetos serão criados em fevereiro de 2027
(`materiais/firebase/criar-projetos.md`). O app já sabe enviar (N2) e o painel já sabe receber (N3). Os dois esperam os dados do projeto em `js/nuvem/config.js` de cada um
(o do painel tem também o `clientId` do login do Google; um teste confere que os dois apontam para o mesmo projeto).

## Quem pode o quê

| | Aluno (login anônimo + código) | Professor (conta Google autorizada) | Qualquer outro |
|---|---|---|---|
| O próprio progresso | Lê e grava | Lê; apaga só com login feito na última hora. **Não altera** | Nada |
| Progresso de um colega | Nada | Idem | Nada |
| Correção das atividades abertas | Lê a sua | Lê e grava; apaga só com login feito na última hora | Nada |
| Códigos de acesso | Usa o seu, uma vez, dentro da validade | Cria (até 60 dias de validade), vê e cancela | Nada |
| Lista de celulares ligados | Vê só o seu | Vê e desliga; o acesso cai na hora | Nada |
| Lista de professores | Nada | Confere se está nela | Nada |

Tudo o que não está escrito nas regras é negado.

## Onde cada coisa fica

- `professores/{uid}`: criado à mão no console do Firebase. O e-mail do professor não vai para o código, que é público.
- `convites/{codigo}`: turma, código do aluno, validade e quem usou.
- `vinculos/{uid}`: qual celular é de qual aluno.
- `turmas/{turma}/alunos/{aluno}`: situação atual. `progresso` é conferido campo a campo; `extras` é texto JSON.
- `turmas/{turma}/alunos/{aluno}/dias/{AAAA-MM-DD}`: `sessoes` e `respostas` do dia, em texto JSON. Em texto a regra consegue
  limitar o tamanho, e o banco não gasta índice com cada resposta (`firestore.indexes.json`).

- `turmas/{turma}/alunos/{aluno}/correcoes/{atividade}` (F10.4): `marca` (certo, parte ou ainda), `comentario` (até 300 letras) e
  `resposta_em`, a hora do envio corrigido. O texto que o aluno escreve vai em `extras`, junto com a situação dele.

- `turmas/{turma}/publico/calendario` (30/12/2026): a liberação publicada pelo painel (`texto` em JSON, igual ao `calendario.json`, até 20.000 letras, e
  `publicado_em`). Só o professor escreve; o celular ligado àquela turma lê. Não tem nada de aluno. No app vale a mais nova entre ela e o arquivo; se for apagada, volta a valer o arquivo.

## Como o professor entra no painel (N3)

Sem biblioteca: a página vai ao Google e volta com um comprovante no endereço, que some na hora; o Firebase confere o comprovante. `state` e `nonce`
sorteados garantem que a volta é daquele pedido. A entrada fica só na aba (`sessionStorage`), até fechar e por no máximo 12 horas; nunca no banco nem no
backup. Os códigos de acesso também não são guardados no computador. **O login real do Google só pode ser provado com o projeto criado:** nos testes ele é imitado.

## De onde veio cada proteção

| Proteção | Recomendação |
|---|---|
| Negar por padrão, mínimo de acesso | OWASP, Proactive Controls C1 e Top 10 A01 |
| Lista fechada de campos (`hasOnly`), tipo e tamanho conferidos | Firebase, "Control access to specific fields" |
| Ler um e listar todos são permissões separadas | Firebase, "Securely query data" |
| Código sorteado (80 bits; o mínimo da OWASP para sessão é 64), de uso único e com validade | OWASP ASVS 5.0 (6.4.1) e Session Management |
| Gastar o código e ligar o celular na mesma gravação | OWASP WSTG (dois usos ao mesmo tempo) e Firebase `getAfter` |
| Login recente para apagar | Reautenticação em ação delicada (OWASP) |
| Nome fora da nuvem, dados só do necessário, prazo para apagar | LGPD, art. 6º (necessidade) |
| Sem arquivo de "conta de serviço": essa chave ignora todas as regras | Firebase, Security checklist |

## O que as regras não fazem

- **Não leem o texto JSON.** O app não põe o nome ali (conferido nos testes da N2), e o painel passa tudo pelo mesmo validador da importação (N3).
- **Não impedem o aluno de inventar as próprias respostas.** O painel refaz a correção de cada resposta com o gabarito (N3) e vale a dele; o XP ainda é o que o celular manda.
  Quem ler o gabarito dentro do app pode enviar respostas certas: nenhuma conferência pega isso.
- **Não impedem alguém de criar logins anônimos vazios.** Sem código, esse login não lê nem grava nada. O App Check, que o Google recomenda,
  carrega um script do reCAPTCHA no app dos alunos: **decidido na N5 que não**, por enquanto.

## Apagar (N5)

O painel apaga nesta ordem: códigos sem uso e celulares, dias e correções, situação e códigos usados; "apagar a turma" tira também a liberação publicada (`painel-professor-9ano/js/nuvem/apagar.js`). As regras aceitam no máximo
20 consultas por gravação em grupo, e cada documento gasta pelo menos uma: nunca juntar mais de 20 escritas. Passar disso aparece como "negado".

**O login anônimo não sai pelo painel.** Depois de apagar, ele é um número aleatório que não aponta para aluno nem turma. Em **janeiro de 2028**, depois de "Apagar a turma",
apagar também a lista em Authentication, no console, menos a conta do professor.

> **ATENÇÃO: NÃO APAGAR ESTE AVISO** (pedido do professor, 26/12/2026). Vale até o professor mandar tirar, mesmo ao limpar ou resumir este arquivo.
>
> **O que "apagar aluno" e "apagar a turma" não fazem sozinhos:**
>
> 1. **Aluno que só manda arquivo é achado pelo nome.** O nome dele no app precisa ser igual ao da lista da chamada (acento e maiúscula não importam) e não pode haver dois iguais na lista. Se não bater, os dados dele **continuam no painel**: acertar o nome na lista e apagar de novo.
> 2. **Outro computador e arquivos já baixados se apagam à mão.** O painel só limpa a nuvem e o computador em que está aberto. Faltam os outros computadores com o painel, as cópias de segurança, os PDFs e os arquivos enviados pelos alunos.
> 3. **O registro de acesso anônimo do celular do aluno fica no Firebase.** É um número aleatório, sem nome. Em **janeiro de 2028**, depois de "Apagar a turma", apagar essa lista no site do Firebase (Authentication), **menos a conta do professor**.

## Lista de segurança para a hora de ligar (N0 e N5)

- [ ] Verificação em duas etapas na conta Google do professor; códigos de reserva em papel
- [ ] Banco criado em "modo de produção", em São Paulo, e com a proteção contra exclusão ligada
- [ ] Só Anônimo e Google ativados; `localhost` retirado dos domínios autorizados do projeto principal
- [ ] Chave do app restrita ao endereço `jrsousa12.github.io` e às APIs usadas
- [ ] Regras publicadas iguais às deste arquivo, e os testes passando
- [ ] Endereço do painel autorizado no login do Google, e a entrada testada de verdade (passos 14 a 18 do guia)
- [ ] Documento do professor em `professores/`, e uma segunda conta de reserva
- [ ] Cópia de segurança pelo painel, guardada fora da nuvem (guia da ANPD para pequeno porte)
- [ ] No projeto de teste, com aluno inventado: apagar um aluno e a turma, e conferir no console que não sobrou nada
- [ ] Nenhuma chave de conta de serviço criada

## Se vazar ou houver suspeita

1. Publicar regras que negam tudo (`allow read, write: if false`): o app continua no celular, sem a nuvem.
2. Avisar a escola no mesmo dia. A Resolução CD/ANPD nº 15/2024 dá **3 dias úteis** para comunicar a ANPD e os responsáveis quando houver
   risco relevante (em dobro para pequeno porte; a escola confirma qual vale).
3. Anotar o que houve, quais códigos de aluno foram atingidos e o que foi feito.

## Testar

`node --test firebase/testes/regras.test.mjs` (uns 10 s; precisa de Java 21; na primeira vez baixa 137 MB do Google).
Também roda dentro do `antes-do-main.mjs`. Mudou uma regra: crie o caso recusado **e** o caso parecido que é aceito.

## Fontes

- https://firebase.google.com/docs/firestore/security/rules-fields · https://firebase.google.com/docs/firestore/security/rules-query
- https://firebase.google.com/docs/firestore/security/rules-conditions · https://firebase.google.com/support/guides/security-checklist
- https://top10proactive.owasp.org/the-top-10/c1-accesscontrol/ · https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- https://cornucopia.owasp.org/taxonomy/asvs-5.0/06-authentication/04-authentication-factor-lifecycle-and-recovery
- https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-sobre-seguranca-da-informacao-para-agentes-de-tratamento-de-pequeno-porte
- https://www.normasbrasil.com.br/norma/?id=458235 (Resolução CD/ANPD nº 15/2024)
