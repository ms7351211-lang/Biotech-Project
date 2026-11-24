# Alteração: cadastro não realiza login automático

Ao criar uma conta, o Firebase autentica temporariamente o usuário. O cadastro grava o perfil no Firestore e encerra essa sessão com `signOut`.

Depois, a interface seleciona a aba **Entrar**, preenche somente o e-mail e mostra a mensagem de sucesso. A senha precisa ser digitada manualmente. A navegação para `sobre.html` acontece somente depois do login.

Arquivos alterados:
- `site/js/firebase-service.js`
- `site/js/script.js`
- `site/login.html`

## Publicar

Atualize estes três arquivos nos respectivos caminhos do seu repositório e publique o conteúdo atualizado pelo Firebase Hosting. Um commit no GitHub, por si só, não atualiza o Firebase Hosting sem uma automação configurada.

## Teste

Cadastre um e-mail novo, confira que a aba Entrar aparece sem abrir a página interna, digite a senha e clique em Acessar Sistema.
