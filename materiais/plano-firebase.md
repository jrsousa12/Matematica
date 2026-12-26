# Plano: Firebase (26/12/2026)

Situação: **aprovado em 26/12/2026, com tudo A.** N0 em andamento: rascunho do termo (`materiais/firebase/termo-nuvem.pdf`) e passo a passo
(`materiais/firebase/criar-projetos.md`) prontos; a aprovação da escola e os 2 projetos ficam com o professor em **fevereiro de 2027** (decisão de 26/12).
**N1 feita em 26/12/2026:** regras de acesso e testes em `firebase/` (`firebase/LEIA.md`). **N2 e N3 feitas no mesmo dia:** o app envia e o painel recebe, desligados até os projetos existirem.
**Consequência:** a turma começa com o arquivo exportado, como hoje, e a nuvem é ligada depois.
Substitui a regra "sem servidor" da especificação e do planejamento 2027.

## 1. O que muda para cada um

- **Aluno:** digita uma vez um código de acesso que o professor entrega. Depois disso o progresso vai sozinho, quando há
  internet. Trocou de celular: o professor gera outro código, e o aluno volta de onde parou
  (cada código vale uma vez, recomendação de segurança seguida na N1).
- **Professor:** abre o painel, entra com a conta Google e vê a turma atualizada, sem receber arquivos.
- **Não muda:** o app funciona inteiro sem internet. O celular continua guardando tudo; a nuvem é uma cópia.
  O arquivo exportado fica como plano B, sem criptografia.

## 2. Decisões do professor

| Nº | Decisão | Recomendação | Outra opção |
|---|---|---|---|
| 1 | Como o aluno entra | **A. Código de acesso** gerado no painel, sem e-mail nem telefone | B. Conta Google do aluno: entrega o e-mail de menores e exige que todos tenham conta |
| 2 | O nome vai para a nuvem? | **A. Não.** Vai só o código; o nome fica no computador do professor, na lista da turma | B. Vai o nome, guardado em São Paulo |
| 3 | Plano do Firebase | **A. Gratuito (Spark)**, sem cartão | B. Pago por uso (Blaze): só se um dia precisarmos de Cloud Functions |
| 4 | Projetos | **A. Dois:** um para o app de teste e outro para o principal | B. Um só: dado de teste misturado com dado de aluno |
| 5 | Quando apagar | **A. Em janeiro de 2028**, ou antes se o responsável pedir | B. Outra data |
| 6 | Quem não autorizar | **A. Usa o app como hoje**, com o arquivo | B. Não participa |

**Nota de participação (26/12/2026, opção A):** quem não autorizar o app faz atividades equivalentes no papel, com o mesmo valor.

## 3. Onde ficam os dados

| Dado | Onde | Observação |
|---|---|---|
| Progresso, respostas e sessões | Firestore em **São Paulo** (`southamerica-east1`) | A região é escolhida na criação e não troca depois |
| Login | **Estados Unidos** | O Firebase Authentication só funciona lá. Por isso o login do aluno é anônimo: fica um número aleatório e dados técnicos do acesso (como o endereço de internet), sem nome nem e-mail |
| Nome do aluno | Computador do professor (decisão 2A) | |

Escolher São Paulo não coloca tudo no Brasil: o login é a exceção, e o termo precisa dizer isso.

## 4. LGPD

- Código mais desempenho continua sendo dado pessoal de menor, mesmo sem o nome.
- O termo atual diz que os dados "ficam salvos apenas no celular". **Deixa de ser verdade: é preciso termo novo, assinado
  antes de qualquer envio.** Deve dizer: o que vai, para quê, onde fica (Brasil, e login nos Estados Unidos), quem vê,
  até quando, como pedir para apagar e que a participação é opcional.
- A escola ou a Secretaria deve aprovar o termo e o uso. Este plano não substitui a orientação jurídica delas,
  inclusive sobre o ECA Digital (Lei 15.211/2025) e as regras do Google para uso por menores, que a pesquisa não esclareceu.
- Sem Google Analytics, sem propaganda, sem ranking público.
- Painel com "Apagar os dados deste aluno" e "Apagar a turma".

## 5. Como funciona por dentro

- **Sem biblioteca (N2):** o app fala direto com os endereços oficiais do Firebase (REST), em `js/nuvem/rede.js`: menos peso e nenhum código de terceiros.
  A CSP libera só os 3 endereços usados.
- **Ligação:** login anônimo; o app grava `vinculos/{uid}` com o código; a regra só aceita se o convite existir.
  Código sorteado de 16 letras e números (`XXXX-XXXX-XXXX-XXXX`), de uso único, com até 60 dias de validade, que o professor pode cancelar. Não dá para listar convites.
- **Dados:** `turmas/{turma}/alunos/{codigo}` (situação atual) e `.../dias/{AAAA-MM-DD}` (sessões e respostas do dia).
  Um documento por dia porque o Firestore limita cada documento a 1 MiB e o ano inteiro passaria disso.
- **Fila de envio (N2):** cada dia tem uma marca do último envio; o que mudou ainda falta ir (sem tabela nova). Envia ao terminar missão, ao abrir e quando a internet volta.
  Falhou: tenta depois, sem incomodar o aluno.
- **Recebimento (N3):** ao abrir o painel com a conta aberta, e no botão "Receber agora", vêm só os dias novos. Fica valendo a correção do painel; o que não bate
  aparece em "Respostas para conferir". Um arquivo importado depois do último envio não é trocado.
- **Dois celulares:** respostas e sessões se juntam pelo identificador; XP e nível são recalculados a partir delas quando der.
  A regra exata de cada campo está na seção 5.1.
- **Celular compartilhado:** uma ligação por aluno, com nomes separados, como já é o banco.
- **Painel:** login Google só do professor (conta fixa nas regras, com verificação em duas etapas). Lê apenas o que mudou e passa pelo **mesmo validador** da importação.

### 5.1 Regras da N4 (aprovadas pelo professor e feitas em 26/12/2026, app 2.48.0)

Prévia: https://claude.ai/artifact/XdqRKeBErUW7E3Nbhp4CNa (fonte em `materiais/pranchas-dois-celulares/`).

- **Defeito resolvido:** antes, dois celulares do mesmo número que estudavam no mesmo dia gravavam o mesmo documento, e o último apagava o que o outro enviou.
  Agora o app busca, junta e só então envia; grava com a condição de que o documento não mudou desde a leitura e, se mudou, repete.
- **Quando busca:** ao ligar, ao abrir o app e ao terminar uma missão. Lê a situação e, se mudou, só os dias novos. Enquanto o primeiro recebimento não terminar, não envia nada.
- **Conta por aparelho:** cada celular tem a sua parte de XP, moedas, dicas, proteções e rodadas perfeitas, e só mexe nela; o total é a soma. Por isso receber duas vezes a mesma coisa não conta em dobro. As partes vão em `extras.nuvem`, que o painel ignora.
- **Duas gravações em menos de 3 s:** o banco recusa; o app espera e envia de novo. Durante uma prática, juntar fica para depois.
- **De cada celular:** as missões do dia e os baús. Quem cumprir as 3 missões nos dois celulares abre um baú grande em cada um.

| Campo | Regra |
|---|---|
| Respostas e sessões | União pelo identificador |
| XP | Soma das partes de cada celular. Na primeira junção com sessões em comum (veio do mesmo arquivo), só conta o que passa do que a nuvem já tem. Nível recalculado |
| Moedas, dicas e protetores | Igual ao XP; o que foi gasto sai da parte de quem gastou. O total nunca fica negativo |
| Medalhas, selos, cartas, acessórios, temas, códigos | União; na mesma medalha, a melhor |
| Dias seguidos | Recontados pelas datas; o recorde não diminui |
| Domínio e revisão | O lado da resposta mais recente de cada item |
| Preferências e missão pela metade | Ficam em cada celular |

- **Testar no app de teste (depois de criar o projeto):** usar o modo "Aluno começando". No "Tudo liberado" cada celular já nasce com 20.000 XP, e a soma fica sem sentido.
- **Limite conhecido:** dia com mais de 35 dias que já está na nuvem não muda (regra da N1). Se os dois lados tiverem esse mesmo dia, o celular fica completo, mas o painel só recebe a diferença pelo arquivo.
- **Celular com estudo de outra pessoa:** o aviso vem antes de gastar o código; o caminho é criar outro espaço no celular compartilhado.

### 5.2 N5: apagar e guardar (aprovada e feita em 26/12/2026, painel 1.20.0)

Prévia: https://claude.ai/artifact/UAR6Gbcbv3ZEHQcVQ3WfLg (fonte em `materiais/pranchas-apagar-dados/`). O pedido do professor ("faça N5 completa") valeu como
aprovação das 5 recomendações: apagar da nuvem e daqui já marcado, digitar o código da turma, lembrete de 7 dias, cópia antiga não traz de volta e sem App Check.

- **Apagar um aluno:** aba Turma, toque no nome. Ordem: códigos e celulares, depois os dias, por último a situação e os códigos já usados; se parar no meio,
  o aluno continua aparecendo e dá para continuar. Login com mais de 50 minutos: entra de novo e volta à mesma pergunta (o banco recusa com mais de 1 hora).
  Neste computador saem também as fotos do "desfazer" e o histórico da importação. "Só da nuvem" deixa o aluno no painel, por arquivo.
- **Quem só manda arquivo** é achado pelo nome igual ao da lista (sem diferença de acento ou maiúscula). Nome diferente ou repetido: a janela não adivinha; acertar o nome da lista.
- **Apagar a turma:** Configurações, com o código digitado. Só aparece com a nuvem ligada; sem ela, basta "Limpar este computador". Os celulares são desligados
  antes, e este computador só é limpo depois que a nuvem ficou vazia. Vale para o código de turma que está nas Configurações.
- **Cópia de segurança:** lembrete na aba Turma 7 dias depois da última, ou logo, se nunca houve. Fica guardado só o número de quem foi apagado e a hora: uma cópia feita antes
  não o traz de volta. A cópia restaurada depois de "Apagar a turma" volta inteira (é o caminho para guardar as notas), menos quem foi apagado um a um.
- **Outro computador com o painel** guarda a própria base: apagar também nele. A janela avisa.
- **Revisão de segurança:** (1) App Check: não. (2) O app **não** apaga o próprio login anônimo: há relato de que o Firebase recusa apagar um login antigo, e o do
  aluno quase sempre é; o login que sobra não aponta para ninguém, e a lista é limpa à mão em janeiro de 2028 (`firebase/LEIA.md`).
  (3) As regras aceitam até 20 consultas por gravação, e a geração de códigos podia passar disso: agora são 10 alunos por vez.
- **ATENÇÃO, não apagar:** os 3 limites do apagar (nome igual ao da lista; outros computadores e arquivos à mão; lista de acessos anônimos em janeiro de 2028) estão no aviso de `firebase/LEIA.md`, "Apagar (N5)".
- **Fica para fevereiro, com o projeto criado:** teste em 2 celulares, apagar de verdade no projeto de teste e passagem ao `main`.

## 6. Segurança

- **Regras do banco:** o aluno lê e grava só o que é dele, no formato e tamanho certos, e não apaga; só o professor lê a turma e
  cria códigos. Todo o resto é negado. A hora do envio é a do servidor.
- **Testes das regras** no emulador do Firebase: aluno A tentando ler ou gravar no aluno B, sem login, campo a mais, texto no lugar de número.
- As correções de 26/12 (texto escapado, números conferidos, CSP) continuam necessárias.
- A chave de configuração do Firebase é pública por natureza; quem protege são as regras. Restringir a chave ao endereço do site.
- **Trapaça:** o painel tem o gabarito e pode refazer a correção de cada resposta, conferir o XP e marcar o que não bate, **de graça**.
  Nem o plano pago impediria tudo: o gabarito vai dentro do app, então quem o ler pode enviar respostas certas.

## 7. Custo

Limites gratuitos do Firestore: 50.000 leituras e 20.000 gravações por dia, 1 GiB guardado. Conta estimada para 40 alunos:

| Uso | Estimativa | Limite |
|---|---|---|
| Gravações por dia | 40 alunos x 5 envios x 2 documentos = 400 | 20.000 |
| Leituras por dia no painel | 40 alunos x 2 documentos x 10 aberturas = 800 | 50.000 |
| Painel num computador novo, no fim do ano | 40 alunos x 200 dias = 8.000 leituras, uma vez | 50.000 |
| Espaço no ano | 40 alunos x 2 MB = 80 MB | 1 GiB |

Passou do limite no plano gratuito: o serviço para até renovar, sem cobrança, e o celular guarda e envia depois.
O Firebase aceita 100 cadastros por hora por endereço de internet: uma turma no mesmo wi-fi cabe.

## 8. Partes (uma por vez, sempre primeiro no `teste`)

| Parte | O que entrega | Quem | Modelo |
|---|---|---|---|
| N0 | Decisões acima, termo novo aprovado, 2 projetos criados com passo a passo | Professor, com o Claude | Sonnet |
| N1 (feita) | Regras do banco e testes no emulador. Sem tela | Claude | Opus |
| N2 (feita, app 2.47.0) | App: tela do código (prévia antes), fila e envio automático, "enviado em..." no Perfil | Claude | Opus |
| N3 (feita, painel 1.19.0) | Painel: entrar, lista da turma e códigos, receber da nuvem, conferir respostas | Claude | Opus |
| N4 (feita, app 2.48.0) | Trocar de celular pela nuvem e juntar dois aparelhos | Claude | Opus |
| N5 (feita, painel 1.20.0; falta a parte de fevereiro) | Apagar aluno e turma, cópia de segurança, revisão de segurança. **Fevereiro:** teste em 2 celulares e passagem ao `main` | Claude e professor | Opus |
| N6 | Equipes (ideia 12), com plano próprio | Claude | Opus |

**Antes de a turma começar:** N0 a N3 e N5. Sem o termo assinado, nenhum aluno é ligado à nuvem.
Se não ficar pronto a tempo, a turma começa com o arquivo, como hoje, e a nuvem é ligada depois sem perder nada.

## 9. Riscos

| Risco | Resposta |
|---|---|
| Aluno passa o código a um colega | O código vale uma vez; o painel mostra os celulares ligados, e o professor desliga e gera outro |
| Regra do banco errada expõe dados | Tudo negado por padrão, testes no emulador, revisão antes do `main`; sem nome na nuvem |
| Google muda preço ou regra | O arquivo exportado continua funcionando |
| Professor perde a conta Google | Verificação em duas etapas, códigos de reserva guardados e uma segunda conta autorizada |

## 10. Fontes

- Preços e limites: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans e https://firebase.google.com/docs/firestore/quotas
- Regiões: https://firebase.google.com/docs/firestore/locations
- Onde o login é processado: https://firebase.google.com/support/privacy (reconferir na N0)
- Limites de cadastro: https://firebase.google.com/docs/auth/limits
