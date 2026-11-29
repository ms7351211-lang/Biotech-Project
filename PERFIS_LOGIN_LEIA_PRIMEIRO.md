# Login separado de professor e aluno (Firebase Spark)

- Alunos entram com e-mails `@biotech.educ.com` e são direcionados a `site/sobre.html`. A área **Minhas turmas** fica em `site/turmas.html`.
- Professores entram com `nome@biotech.docente.com` e são direcionados a `site/professor.html`. Para ser professor, a conta precisa **também** ter `role: teacher` no documento `users/{uid}` no Firestore. O domínio por si só não concede permissões.
- Cadastro público permite somente alunos e impede registros com e-mail `@biotech.docente.com`. O administrador deve criar as contas docentes no Firebase Authentication e configurar o documento `users/{uid}` no Firestore com `name`, `email`, `role: teacher`.
- Blog (`site/blog.html`) mostra os avisos da turma; professores publicam, alunos visualizam. Sem turma matriculada, o aluno vê um aviso apropriado.
- Se já existe conta docente cadastrada como `student`, corrija `users/{uid}.role` no console. **Não** altere regras para permitir edição do próprio campo `role`.
- Se o e-mail de professor ainda não existe no Firebase Authentication, crie-o em Authentication → Users. Não há criação automática de perfis privilegiados.
- Para publicar, abra o terminal na pasta que contém `firebase.json` e rode `firebase.cmd deploy --only hosting,firestore:rules,firestore:indexes`.
- Ao atualizar o site, use Ctrl+Shift+R para evitar arquivos JS em cache.
