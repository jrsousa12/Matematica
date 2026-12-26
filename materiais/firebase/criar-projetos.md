# Criar os projetos no Firebase (passo a passo do professor)

Leva uns 20 minutos, no computador. Os nomes dos botões podem mudar um pouco: se a tela não bater, mande uma foto antes de continuar.
**Criar os projetos não envia dado de aluno nenhum.** O app só será ligado a eles nas próximas partes.

## Antes

1. Escolha a conta Google que será a dona. Prefira uma sua: contas da escola podem bloquear a criação e se perdem se você sair dela.
2. Ligue a **verificação em duas etapas** dessa conta (myaccount.google.com, Segurança) e guarde os códigos de reserva em papel.

## Projeto 1: teste

1. Abra https://console.firebase.google.com e toque em **Criar um projeto**.
2. Nome: `mat9-teste`.
3. **Google Analytics: desligue.** O termo diz que não há esse tipo de coleta. Se aparecer oferta de Gemini ou IA, pode recusar.
4. Confira que o plano embaixo, no menu, é **Spark (gratuito)**. Não cadastre cartão.

### Banco de dados (atenção à região)

5. No menu, abra **Firestore Database** e toque em **Criar banco de dados**. Se perguntar a edição, escolha **Standard**.
6. Identificador: deixe `(default)`.
7. **Local: `southamerica-east1 (São Paulo)`. Confira duas vezes: não dá para trocar depois.**
8. Regras: escolha **modo de produção** (tudo fechado). Nunca o "modo de teste", que deixa o banco aberto.

### Login

9. Abra **Authentication** e toque em **Vamos começar**.
10. Em **Método de login**, ative **Anônimo** (alunos) e **Google** (você). Não ative mais nenhum.
11. Em **Configurações**, **Domínios autorizados**, adicione `jrsousa12.github.io`.

### Dados para o Claude

12. Na engrenagem, **Configurações do projeto**, **Seus aplicativos**, toque no ícone **Web** (`</>`). Apelido: `app`. **Não** marque Firebase Hosting.
13. Copie o bloco `firebaseConfig` que aparece e cole na conversa. Ele não é segredo: vai dentro do app, e quem protege os dados são as regras do banco.

## Projeto 2: principal

Repita tudo com o nome `mat9-app`.

## Nunca mande a ninguém, nem ao Claude

- Sua senha ou códigos de verificação.
- Arquivo de **conta de serviço** ("Gerar nova chave privada"). Ele abre o banco inteiro, e não vamos precisar dele.

## Conferência

- [ ] Dois projetos no plano Spark, sem cartão
- [ ] Região São Paulo nos dois
- [ ] Modo de produção nos dois
- [ ] Só Anônimo e Google ativados
- [ ] `jrsousa12.github.io` autorizado nos dois
- [ ] Os dois blocos `firebaseConfig` enviados na conversa
