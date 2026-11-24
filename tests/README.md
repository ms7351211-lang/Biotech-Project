# Verificação

Requer Node.js 22 e Java 21 ou superior.

Na pasta tests:

```sh
npm install
npx playwright install chromium
```

Para validar as regras com Firestore Emulator (não usa dados reais):

```sh
npm run test:rules
```

Para o navegador, inicie primeiro um servidor na raiz do projeto, em outro terminal:

```sh
python -m http.server 8000
```

Então, na pasta tests:

```sh
npm run test:browser
```

O teste de navegador substitui o serviço Firebase por dados simulados. Cobre login, criação de turma, inclusão de aluno, publicação, texto sem execução de HTML, acesso ao blog, bloqueio do painel docente para aluno e disparo da sincronização do progresso e abertura das páginas existentes de aulas e questionários. A biblioteca Three.js usada no teste está incluída como fixture (MIT). Não substitui teste de integração com seu projeto real.

O teste de regras executa o Firestore Emulator real: acesso anônimo negado, aluno fora da turma negado, perfil docente não pode ser autoatribuído, publicação restrita ao professor, progresso restrito ao próprio aluno e professor vinculado, índice de autorização sem escrita pelo cliente e consultas por matrícula/professor.

Executados nesta entrega: fluxo de navegador e regras do Firestore, ambos aprovados. O gatilho Cloud Function precisa ser implantado e validado no seu projeto; no teste de regras, o vínculo privado é criado pela preparação de dados.
