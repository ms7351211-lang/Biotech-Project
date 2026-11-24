# BioTech — Área docente e salas

## Segurança e ativação inicial

**Não existe senha mestra nem e-mail especial que, sozinho, dê poderes docentes.**

1. Em Firebase Console > Authentication > Users, crie uma conta de professor (ou identifique uma conta preexistente). Guarde o **UID**. Não use o formulário público de cadastro de alunos para criar professor.
2. Em Firestore Database > Data, crie a coleção `teacherAccess` e o documento com ID **exatamente igual ao UID** do professor; campos: `active` (boolean) `true`, `name` (string) com o nome do professor.
3. Implante as regras novas: `firebase deploy --only firestore:rules --project biotech-university`. Faça backup das regras vigentes antes da substituição.
4. Implante o site: `firebase deploy --only hosting --project biotech-university` a partir da **raiz do projeto** onde está `firebase.json`.
5. Abra `/site/login.html`, faça login com a conta do professor e será redirecionado para `/site/professor.html`.

## Dados existentes

O professor pode criar "Sala 1", "Sala 2" etc. e vincular contas que **já estejam presentes** na coleção `users` no Firestore, sem criar usuários de exemplo. Marco, Gildo, João, José e Márcia aparecerão se os respectivos perfis estiverem cadastrados em `users`; não é possível garantir isso sem ler o banco online. Se existirem apenas em Firebase Authentication e não em `users`, será necessário criar/sincronizar os perfis reais com seus UIDs.

O professor pode ver somente progresso de alunos de salas sob sua responsabilidade. Nenhum aluno pode ativar acesso docente nem mudar de turma sozinho. Um professor não pode retirar alunos de uma sala de outro professor.

O painel mostra aulas concluídas, total conhecido e média dos módulos com resultado salvo. Sem dados do aluno, aparece "sem dados"; não são inventadas notas. O modelo usa a coleção `progress/{uid}` existente.

## Limites e migração

As contas antigas continuam válidas. As alterações são feitas em regras e interface; **não apagam** alunos nem progresso. A implantação das regras é necessária para a área docente funcionar. Para segurança, faça primeiro implantação e validação em ambiente de teste antes de atualizar a produção. O relatório `RELATORIO_LIMPEZA.md` explica os arquivos eliminados.
