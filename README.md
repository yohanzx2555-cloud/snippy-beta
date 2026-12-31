# Snippy beta

Snippy é uma aplicação web de vídeos curtos com interface responsiva e backend Firebase. O projeto está configurado para o Firebase Web app **zonasocial**. Não inclui vídeos, usuários ou publicações de demonstração: o feed começa vazio e recebe conteúdo publicado por usuários reais.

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

## 1. Configurar o projeto Firebase

O arquivo `src/firebase.js` já contém a configuração Web fornecida para o projeto `zonasocial`. Para ativar os serviços no [Firebase Console](https://console.firebase.google.com/project/zonasocial/overview):

1. Em **Authentication → Sign-in method**, habilite **Email/Password**.
2. Em **Firestore Database**, crie o banco de dados.
3. Em **Storage**, habilite o bucket `zonasocial.firebasestorage.app`.
4. Publique as regras deste repositório: `firestore.rules` e `storage.rules`.
5. Confira em **Project settings → Your apps** se a configuração Web corresponde ao projeto.

As variáveis opcionais de `.env.example` podem substituir os valores padrão em ambientes de implantação. Não é necessário criar `.env.local` para usar a configuração já incluída.

> A configuração Web (incluindo Firebase apiKey) identifica o projeto cliente e não é uma credencial administrativa. Nunca adicione service-account JSON, chaves privadas ou segredos Admin SDK ao frontend.

## 2. Executar localmente

```bash
npm install
npm run dev
```

Para validar a versão de produção:

```bash
npm run build
npm run preview
```

## 3. Como funciona a autenticação

### Componentes

- **`src/firebase.js`** inicializa o SDK Firebase com a configuração Web do projeto `zonasocial` e exporta `auth`, `db` e `storage`. O Firebase Analytics é inicializado apenas quando o navegador oferece suporte.
- **`AuthScreen` em `src/App.jsx`** coleta e-mail/senha e chama `createUserWithEmailAndPassword` ou `signInWithEmailAndPassword`.
- **`onAuthStateChanged`** observa a sessão restaurada ou alterada pelo SDK e atualiza o estado React.
- **Cloud Firestore `users/{uid}`** guarda os dados do perfil; o documento é identificado pelo UID do Firebase Auth.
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
- **UID:** identificador da conta, usado como chave de perfil e para verificar propriedade.
- **ID token:** token de curta duração emitido pelo Firebase Auth e gerenciado/renovado pelo SDK. Não deve ser copiado para arquivos, logs ou URLs.
- **Refresh token:** usado pelo SDK para renovar a sessão; não deve ser exposto nem armazenado manualmente pela aplicação.
- **Configuração Web Firebase:** `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId` e `appId` identificam o projeto cliente. A Firebase Web API key não é uma senha de administrador; a segurança dos dados depende de Authentication, Security Rules e configuração do projeto.
- **Segredos administrativos:** nunca coloque service-account JSON, chaves privadas ou credenciais Admin SDK em `VITE_*`, no navegador ou no repositório. Operações privilegiadas devem ficar em backend confiável/Cloud Functions com IAM.

## 4. Limitações e próximos passos de produção

Esta versão ainda não implementa comentários, seguir usuários, moderação, denúncias, bloqueio, feed algorítmico, transcodificação, thumbnails, paginação avançada, notificações, nem proteção contra abuso de curtidas. O contador de curtidas atual não impede curtidas duplicadas; antes de abrir ao público em grande escala, modele curtidas por usuário e valide no backend ou nas regras.

Configure também App Check, limites de upload, política de privacidade, termos, moderação e monitoramento de custos. Revise as regras com o Firebase Emulator Suite antes de produção.

## Segurança

A configuração Web incluída é pública por natureza, mas não substitui regras de segurança. As regras atuais são um ponto de partida e devem ser testadas e endurecidas antes de um lançamento público.
