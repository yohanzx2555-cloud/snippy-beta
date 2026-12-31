# Snippy beta

Snippy é uma aplicação web de vídeos curtos com interface responsiva e backend Firebase. O repositório não inclui vídeos, usuários ou publicações de demonstração: o feed começa vazio e recebe conteúdo publicado por usuários reais.

## Recursos implementados

- Cadastro e login com e-mail e senha via Firebase Authentication.
- Sessão observada com `onAuthStateChanged`; sair com `signOut`.
- Perfil com nome, identificador e bio editável.
- Upload de MP4, WebM e MOV para Firebase Storage, com progresso.
- Publicações persistidas no Cloud Firestore e feed cronológico.
- Pesquisa de perfis por nome ou @usuário.
- Curtidas com atualização atômica `increment(1)`.
- Regras iniciais de segurança para Firestore e Storage.
- Layout responsivo, sem vídeos ou perfis fictícios.

## 1. Criar e configurar o Firebase

1. Abra [Firebase Console](https://console.firebase.google.com/) e crie um projeto.
2. Em **Authentication → Sign-in method**, habilite **Email/Password**.
3. Em **Firestore Database**, crie um banco de dados.
4. Em **Storage**, habilite o bucket.
5. Em **Project settings → General → Your apps**, registre um app Web.
6. Copie as configurações do app Web para um arquivo local chamado `.env.local`, usando as chaves de `.env.example`.
7. No console Firebase, publique as regras deste repositório: `firestore.rules` e `storage.rules`.

> O projeto Firebase e suas credenciais de configuração ainda precisam ser fornecidos pelo proprietário. Sem isso, o site mostra a tela de configuração e não tenta usar um backend fictício.

## 2. Executar localmente

```bash
npm install
cp .env.example .env.local
# preencha .env.local com a configuração do Firebase
npm run dev
```

Para validar a versão de produção:

```bash
npm run build
npm run preview
```

## 3. Como funciona a autenticação

### Componentes

- **`src/firebase.js`** inicializa o SDK Firebase e exporta `auth`, `db` e `storage`. A inicialização só ocorre quando as seis variáveis obrigatórias estão presentes.
- **`AuthScreen` em `src/App.jsx`** coleta e-mail/senha e chama `createUserWithEmailAndPassword` ou `signInWithEmailAndPassword`.
- **`onAuthStateChanged`** observa a sessão restaurada ou alterada pelo SDK e atualiza o estado React.
- **Cloud Firestore `users/{uid}`** guarda os dados públicos do perfil; o documento é identificado pelo UID do Firebase Auth.
- **Firestore e Storage Security Rules** validam no servidor a identidade e a propriedade dos recursos.

### Fluxo de requisição

1. O usuário envia e-mail e senha pelo formulário.
2. O SDK Firebase Auth envia a solicitação HTTPS aos serviços de autenticação do Firebase.
3. No cadastro, o Firebase cria a conta e devolve uma credencial de usuário; o app atualiza o nome de exibição e cria `users/{uid}`.
4. No login, o Firebase valida a senha e estabelece a sessão. O SDK gerencia os tokens e a persistência da sessão.
5. `onAuthStateChanged` notifica o app sobre o usuário autenticado; o app carrega o perfil e assina a consulta do feed.
6. Nas leituras e gravações do Firestore/Storage, o SDK inclui a autenticação Firebase. As Security Rules verificam `request.auth.uid` antes de permitir a operação.
7. Ao sair, `signOut(auth)` encerra a sessão local; o observador retorna o app à tela de login.

### Credenciais e tokens

- **Senha:** enviada ao Firebase Authentication pelo SDK; não é gravada no Firestore, Storage, código-fonte ou estado persistente do app.
- **UID:** identificador público da conta, usado como chave de perfil e para verificar propriedade.
- **ID token:** token de curta duração emitido pelo Firebase Auth e gerenciado/renovado pelo SDK. Não deve ser copiado para arquivos, logs ou URLs.
- **Refresh token:** usado pelo SDK para renovar a sessão; não deve ser exposto nem armazenado manualmente pela aplicação.
- **Configuração Web Firebase:** `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId` e `appId` identificam o projeto cliente. A Firebase Web API key não é uma senha de administrador; a segurança dos dados depende de Authentication, Security Rules e configuração do projeto.
- **Segredos administrativos:** nunca coloque service-account JSON, chaves privadas ou credenciais Admin SDK em `VITE_*`, no navegador ou no repositório. Operações privilegiadas devem ficar em backend confiável/Cloud Functions com IAM.

## 4. Limitações e próximos passos de produção

Esta primeira versão funcional não implementa ainda comentários, seguir usuários, moderação, denúncias, bloqueio, feed algorítmico, transcodificação, thumbnails, paginação avançada, notificações, nem proteção contra abuso de curtidas. O contador de curtidas atual é uma demonstração funcional de interação, mas não é uma solução anti-fraude: antes de abrir ao público em grande escala, modele curtidas por usuário em subcoleção/documento e use regras ou backend para impedir duplicidade.

Configure também App Check, limites de upload, política de privacidade, termos, moderação e monitoramento de custos. Revise as regras com o Firebase Emulator Suite antes de produção.

## Segurança

Não publique `.env.local`. O arquivo está ignorado pelo Git. As regras são um ponto de partida e devem ser testadas e endurecidas antes de um lançamento público.
