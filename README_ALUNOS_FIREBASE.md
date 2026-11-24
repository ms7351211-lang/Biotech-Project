# BioTech — somente alunos (Firebase Spark)

Esta versão remove o painel e o login de professor, a seção Minhas turmas e avisos de turma. O Blog permanece com conteúdo científico, e os alunos podem entrar, estudar e salvar seus resultados em `progress/{uid}`.

## Publicação
Abra **esta pasta**, que contém `firebase.json`, e execute:

```powershell
firebase.cmd use --add
firebase.cmd deploy --only hosting,firestore:rules
```

Selecione o mesmo projeto Firebase de antes. É importante publicar **as regras do Firestore**, não somente Hosting. Não execute `firebase init` sobre o projeto existente.

Os usuários e dados existentes no Firebase não são excluídos. Acesso docente fica desativado; contas com role `teacher` não entram na interface do aluno.

Teste cadastro, login, perfil, questionários e salvamento do progresso em contas reais. Esta versão foi validada de forma estática, sem conexão com seu Firebase.
