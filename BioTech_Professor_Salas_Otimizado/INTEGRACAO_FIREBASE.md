# BioTech — configuração do Firebase

## O que mudou
- Login e cadastro reais com Firebase Authentication (e-mail/senha).
- Redirecionamento conforme `users/{uid}.role`: `student` ou `teacher`.
- Painel exclusivo do professor: criar turmas, adicionar alunos cadastrados por e-mail, consultar aulas concluídas, última aula e média dos melhores resultados dos questionários.
- Blog com avisos reais por turma. Somente o professor responsável publica/exclui; alunos matriculados leem.
- Progresso carregado do Firestore antes dos scripts das aulas. O localStorage é cache de compatibilidade da sessão, não banco de contas. Uma nova sessão limpa o cache antes de restaurar os dados do usuário.

## 1. Criar o projeto
No https://console.firebase.google.com crie um projeto e registre um aplicativo Web (ícone </>). Copie o objeto de configuração para `site/js/firebase-config.js`, substituindo todos os PREENCHER. A configuração Web é pública; nunca coloque chave de conta de serviço no site.

Em Authentication > Sign-in method, ative E-mail/senha. Em Settings > Authorized domains, adicione seu domínio e localhost para testes. Crie Cloud Firestore em modo de produção. Escolha a região antes de criar.

## 2. Publicar sem pagar: plano Spark (gratuito)

O painel do professor **não usa Cloud Functions** nesta versão. Firebase Authentication com e-mail/senha, Firestore e Hosting funcionam com as cotas gratuitas do plano Spark. Não é preciso vincular cartão nem migrar para Blaze.

Com a CLI Firebase instalada, na pasta que contém `firebase.json`:

```sh
firebase login
firebase use --add
firebase deploy --only firestore:rules,firestore:indexes,hosting
```

**Importante:** também é possível colar o conteúdo de `firestore.rules` na guia Firestore Database > Regras e clicar em Publicar; sem publicar as regras atualizadas, as permissões antigas continuarão ativas. Para apenas hospedar o site, use `firebase deploy --only hosting`.

### Como os resultados chegam ao professor

Quando o aluno entra ou salva o progresso, o navegador grava uma cópia na subcoleção `classes/{turma}/studentProgress/{aluno}`. Somente o professor dono da turma e o próprio aluno matriculado podem ler a cópia; só o aluno escreve. Se o professor adicionar um aluno que já fez aulas, peça ao aluno para entrar novamente no site conectado à internet. Até essa sincronização, aparecerá “Sem registro”. A conta do professor continua dependendo da liberação do campo `users/{uid}.role` conforme a seção seguinte.

## 3. Liberar professores (somente administrador)
Crie a conta normalmente pela tela de cadastro. No Firestore Console, abra `users`, encontre o documento pelo UID do Authentication e altere `role` de `student` para `teacher`. Saia e entre novamente. Não há seletor público que conceda acesso de professor. As regras impedem alterações de perfil feitas pelo navegador.

## 4. Usar
1. Cadastre professor e aluno com e-mails reais diferentes.
2. Libere o professor conforme acima; entre com ele e crie a turma.
3. Adicione o e-mail do aluno já cadastrado (em minúsculas).
4. Publique um aviso. Entre como aluno e abra Blog ou Minhas turmas.
5. Faça aulas/questionários e aguarde a confirmação de sincronização antes de sair. No painel docente, atualize a página para consultar os resultados.

## Dados e limites
`users/{uid}`: nome, e-mail, perfil. `classes/{id}`: professor, nome e IDs dos alunos. `classes/{id}/notices/{id}`: avisos. `progress/{uid}`: aulas, contexto e resultados. `classes/{cid}/studentProgress/{uid}`: cópia de progresso por turma escrita pelo próprio aluno, protegida pelas regras do Firestore.

As contas antigas eram locais e guardavam senhas em texto aberto. Elas não são importadas: usuários devem criar novas contas; nunca copie essas senhas para o Firestore. Progresso anterior do navegador também não é importado automaticamente, pois não há vínculo confiável com uma conta. O cache antigo é limpo no primeiro acesso autenticado.

A média apresentada usa os melhores resultados por questionário/aula. É acompanhamento pedagógico; as respostas e notas ainda são calculadas no navegador, podendo ser alteradas pelo aluno. Para avaliação oficial, mova a correção para uma função no servidor. A conclusão usa as 113 aulas do material atual. Não há presença online, anexos ou entrega de atividades nesta versão.

O cache local mantém os mecanismos atuais das aulas, mas a sincronização exige conexão. Em falha aparece um aviso com opção de nova tentativa; aguarde a confirmação antes de navegar. Não edite simultaneamente o progresso em vários dispositivos (a última gravação prevalece).

## Validação antes do uso real
Teste duas contas de professor e duas de aluno. Um aluno não deve abrir o painel docente, publicar avisos, alterar seu role ou ler uma turma alheia. Um professor só deve ler progresso de seus matriculados. As regras são a proteção efetiva dos dados: o HTML/JavaScript estático pode ser baixado publicamente.

Os testes automatizados locais e suas instruções estão em `tests/README.md`. A conexão com seu projeto real depende da configuração acima; não foi implantada na sua conta nesta entrega.

## Se o login do professor não abrir

1. Em **Firebase Authentication > Users**, confirme se o professor está cadastrado. Ative o provedor **Email/Password**.
2. Em **Firestore > users > UID do professor**, confira `role` exatamente como **`teacher`** (não `professor`). Só o administrador pode editar esse campo no Console.
3. Confirme que as regras Firestore desta versão foram publicadas; verifique também **Authentication > Settings > Authorized domains**.
4. Faça logout e login novamente, e abra `/site/professor.html`.
5. Se houver erro, abra o console do navegador e confira a mensagem de `permission-denied`, `auth/invalid-credential` ou `auth/unauthorized-domain`. **Não** abra as regras de leitura para todo mundo.

Não foram realizados deploy nem alterações no seu Firebase a partir deste ZIP.
