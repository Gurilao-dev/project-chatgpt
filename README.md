
# 🔐 Simulador de Login com Node.js + Firebase Firestore

Projeto educacional que **simula** cadastro, login, edição e exclusão de conta usando:
- **Frontend:** HTML + CSS + JS puro (fetch)
- **Backend:** Node.js (Express) + Firebase **Admin SDK**
- **Banco:** Firestore (Firebase)

> ⚠️ **Importante:** Este projeto é **educacional**. Não use para produção real. Para um app de verdade, use **Firebase Authentication** e **NUNCA** armazene senhas em texto puro. Aqui usamos **hash com bcrypt** no servidor para demonstrar o fluxo.

---

## 🚀 Passo a passo para configurar o Firebase

1. **Crie um projeto no Firebase**
   - Acesse o [console Firebase](https://console.firebase.google.com/), clique em **Adicionar projeto** e siga o fluxo.

2. **Ative o Firestore**
   - No menu esquerdo → **Firestore Database** → **Criar Banco de Dados** → modo **Produção** (pode ser teste durante desenvolvimento) → escolha a região.

3. **Crie uma Conta de Serviço (Admin SDK)**
   - Menu ⚙️ do projeto → **Configurações do projeto** → **Contas de serviço** → **SDK do Firebase Admin** → **Gerar nova chave privada** → Baixe o arquivo `serviceAccountKey.json`.
   - **NÃO** faça commit desse arquivo no Git. Ele é secreto.

4. **Escolha como vai fornecer a credencial ao servidor**
   - **Opção A (recomendada no Render/Heroku):** cole o **JSON inteiro** da conta de serviço na variável `.env` `FIREBASE_SERVICE_ACCOUNT_JSON` (escape `\n` nas quebras da private key).
   - **Opção B (local):** salve o arquivo como `serviceAccountKey.json` na raiz do projeto e use `GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json` no `.env`.

5. **Baixe este projeto e instale dependências**
   ```bash
   npm install
   npm run dev # ou npm start
   ```

6. **Acesse o app**
   - Abra `http://localhost:3000`

---

## ⚙️ Variáveis de ambiente (.env)

Veja o `.env.example` e crie o seu `.env`:
```env
PORT=3000
# UMA das duas opções abaixo:
FIREBASE_SERVICE_ACCOUNT_JSON={...json da conta de serviço...}
# ou
# GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json
```

---

## ▶️ Scripts

- `npm run dev` — inicia com **nodemon** (hot reload)
- `npm start` — inicia com Node

---

## 📁 Estrutura

```
.
├── server.js
├── package.json
├── .env.example
├── .gitignore
└── public
    ├── index.html
    ├── style.css
    └── app.js
```

---

## 🔒 Segurança (leia!)

- **Não** armazene senha em texto puro — aqui usamos **bcrypt** (hash) para demonstrar a prática correta mínima.
- Para produção, prefira **Firebase Authentication** (email/senha, Google, etc.).
- **Nunca** exponha a chave da conta de serviço no frontend ou em repositórios públicos.

---

## 🛠️ API (para referência)

- `POST /api/register` — cria usuário (email único). Body: `{ email, password }`
- `POST /api/login` — autentica. Body: `{ email, password }`
- `PUT /api/users/:id` — altera email e/ou senha. Body: `{ currentPassword, newEmail?, newPassword? }`
- `DELETE /api/users/:id` — apaga conta. Body: `{ currentPassword }`

Todas retornam JSON. Em caso de erro, retornam `{ error: "mensagem" }` e status adequado.

---

## 🧪 Teste rápido (passos)

1. Cadastre um usuário com email/senha.
2. Faça login com o mesmo email/senha.
3. Já logado, edite o email e/ou senha.
4. Opcional: exclua a conta.

---

## 📦 Deploy no Render (resumo)

- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment:** adicione a variável `FIREBASE_SERVICE_ACCOUNT_JSON` com o **JSON** (escape `\n` na private key) **ou** suba o arquivo e use `GOOGLE_APPLICATION_CREDENTIALS` com caminho.
- Habilite a porta dinâmica do Render: o `server.js` já lê `process.env.PORT`.

---

## ❓ O que você precisa me enviar para eu **preconfigurar** pra você

- **(Preferencial)** O conteúdo do **JSON da Conta de Serviço** (pode colar aqui entre crases \`\` para eu montar o `.env` pra você). *Não compartilhe publicamente.*
- **ou** o **ID do projeto** + `client_email` + `private_key` (com `\n` nas quebras).
- Se pretende hospedar no **Render**, me avise para eu ajustar qualquer detalhe adicional de config (mas, em geral, já está pronto).

---

Feito com ❤️ para estudo. Qualquer dúvida, chama!
