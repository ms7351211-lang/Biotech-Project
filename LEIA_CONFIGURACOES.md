# Nova página de configurações — BioTech University

- `site/configuracoes.html` é acessada pelo card de usuário das páginas de alunos.
- ID mostrado: **001 temporário**. O UID interno do Firebase não muda. Este valor ainda não é uma numeração exclusiva/sequencial por aluno.
- "Membro desde" é a data do **primeiro login após instalar esta versão** (`users/{uid}.firstLoginAt`). Não equivale ao cadastro histórico de contas antigas.
- Atualização de nome: grava em `users/{uid}` e Firebase Authentication.
- Atualização de e-mail: pede a senha atual, manda verificação ao novo e-mail e só troca após confirmação.
- Atualização de senha: exige senha atual.
- **Publique também `firestore.rules`**, não apenas o Hosting. Antes, faça cópia das regras de produção e valide com os testes do projeto.
- Após mudar nome/e-mail, entre novamente para atualizar o cartão nas páginas abertas.
- Não alteramos `role`, `classId` ou o progresso.
