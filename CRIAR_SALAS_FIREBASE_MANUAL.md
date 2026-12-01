# Cadastro manual de salas no Firebase (Firestore)

A criação de salas foi removida da interface do professor e do código cliente. O painel agora apenas lista salas existentes e permite matricular alunos.

## Como cadastrar uma sala
1. Abra o Firebase Console e selecione o projeto `biotech-university`.
2. Entre em **Firestore Database → Data**.
3. Abra a coleção `classes` (crie-a se ainda não existir).
4. Clique em **Add document**. O ID pode ser automático.
5. Adicione os campos abaixo, com os tipos indicados:
   - `name` — **string** — nome visível, por exemplo `Sala 1 - Biotecnologia`.
   - `teacherId` — **string** — UID exato do professor dono da sala (copie do Firebase Authentication → Users).
   - `createdAt` — **timestamp** — data e hora de criação (se não quiser preencher, pode omitir este campo; as regras atuais permitem que o documento tenha apenas os campos name e teacherId).
6. Salve o documento. Recarregue a página de Professor; a sala deve aparecer na lista.
7. Selecione a sala e matricule os alunos já cadastrados.

## Atenção
- `teacherId` deve ser o UID, não o e-mail nem o nome.
- `name` deve ser uma string entre 1 e 80 caracteres.
- Não crie nem altere documentos de `teacherAccess` por conta própria, a menos que você seja a administração responsável: esse documento controla o acesso docente.
- O painel só lista salas cujo `teacherId` corresponde ao UID do professor conectado.
