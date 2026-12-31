# Snippy Beta

Aplicação web de vídeos curtos com React, Vite e Firebase.

## O que está implementado
- Cadastro, login, logout e recuperação de senha por Firebase Authentication.
- Feed público de vídeos, pesquisa por legenda/usuário, reprodução HTML5.
- Upload de vídeos para Firebase Storage (limite de 150 MB).
- Curtidas e comentários armazenados no Firestore.
- Perfil básico com vídeos publicados.
- Layout responsivo para celular e desktop.

## Configuração
1. No Firebase Console do projeto `zonasocial`, habilite Authentication > Email/Password.
2. Crie o banco Firestore e habilite o Storage.
3. Copie `.env.example` para `.env` e preencha as variáveis (a configuração web informada já foi transcrita; confira a API key).
4. Publique `firestore.rules` nas regras do Firestore e `storage.rules` nas regras do Storage.
5. Execute:
   ```bash
   npm install
   npm run dev
   ```
6. Para gerar build: `npm run build`.

## Firebase
A configuração web Firebase (incluindo `apiKey`) é enviada ao navegador e não é uma senha administrativa. A segurança depende das regras do Firestore/Storage, restrições de API e controles do Firebase. Nunca coloque service-account JSON, chaves privadas ou credenciais de administrador no frontend.

## Antes de produção
Este é um primeiro release funcional, não uma plataforma de escala TikTok. Antes de abrir ao público, revise as regras com testes, configure App Check, limites anti-spam, moderação/denúncia, paginação, compressão/transcodificação de vídeo, thumbnails, políticas de privacidade e termos. O perfil e o fluxo de comentários são básicos; notificações, seguidores e edição de perfil avançada ainda não estão incluídos.
