# BioTech University

Plataforma educacional em HTML, CSS e JavaScript, integrada ao Firebase (Authentication e Firestore).

## Estrutura

- `index.html`: página inicial.
- `site/`: páginas, estilos, scripts e imagens.
- `assets/`: recursos da página inicial.
- `firebase.json`: configuração de implantação no Firebase Hosting.
- `firestore.rules` e `firestore.indexes.json`: regras e índices do banco.
- `tests/`: testes locais.

## Executar localmente

O projeto usa módulos JavaScript e deve ser servido via HTTP (não abra diretamente por `file://`).

No terminal, na pasta do projeto:

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`. A autenticação e os dados dependem do projeto Firebase configurado.

## Publicação

O projeto está configurado para Firebase Hosting. Enviar os arquivos ao GitHub **não publica automaticamente** o site.

Antes de publicar, revise as regras de segurança do Firestore e as configurações de domínios autorizados no Firebase Authentication.
