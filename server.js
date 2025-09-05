
/**
 * Simulador de cadastro/login/edição/remoção com Firestore (Firebase Admin).
 * ⚠️ Educacional. Use Firebase Auth para produção real.
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bcrypt = require('bcryptjs');
const admin = require('firebase-admin');
const path = require('path');

// ---- Firebase Admin init (duas opções) ----
function initFirebase() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const json = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({ credential: admin.credential.cert(json) });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({ credential: admin.credential.applicationDefault() });
  } else {
    throw new Error('Credencial Firebase não encontrada. Configure FIREBASE_SERVICE_ACCOUNT_JSON ou GOOGLE_APPLICATION_CREDENTIALS no .env');
  }
}
initFirebase();
const db = admin.firestore();
const USERS_COLLECTION = process.env.USERS_COLLECTION || 'users';

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

// Helpers
async function findUserByEmail(email) {
  const snap = await db.collection(USERS_COLLECTION).where('email', '==', email).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { id: doc.id, ...doc.data() };
}

function sanitizeUser(u) {
  if (!u) return null;
  const { passwordHash, ...safe } = u;
  return safe;
}

// ---- Rotas ----

// Cadastro
app.post('/api/register', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Informe email e password.' });
    }
    const exists = await findUserByEmail(email);
    if (exists) {
      return res.status(409).json({ error: 'Email já cadastrado.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const docRef = await db.collection(USERS_COLLECTION).add({
      email,
      passwordHash,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    const created = await docRef.get();
    return res.status(201).json({ id: created.id, email: created.get('email') });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro ao cadastrar.' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Informe email e password.' });
    }
    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Credenciais inválidas.' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Credenciais inválidas.' });
    return res.json({ id: user.id, email: user.email });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro ao logar.' });
  }
});

// Editar (email e/ou senha) — exige currentPassword
app.put('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { currentPassword, newEmail, newPassword } = req.body || {};
    if (!currentPassword) return res.status(400).json({ error: 'Informe currentPassword.' });
    if (!newEmail && !newPassword) return res.status(400).json({ error: 'Nada para atualizar.' });

    const docRef = db.collection(USERS_COLLECTION).doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Usuário não encontrado.' });
    const user = { id: doc.id, ...doc.data() };

    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Senha atual incorreta.' });

    const updateData = { updatedAt: admin.firestore.FieldValue.serverTimestamp() };

    if (newEmail && newEmail !== user.email) {
      const already = await findUserByEmail(newEmail);
      if (already && already.id !== id) {
        return res.status(409).json({ error: 'Novo email já está em uso.' });
      }
      updateData.email = newEmail;
    }
    if (newPassword) {
      updateData.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    await docRef.update(updateData);
    const updated = await docRef.get();
    return res.json({ id: updated.id, email: updated.get('email') });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro ao atualizar.' });
  }
});

// Excluir — exige currentPassword
app.delete('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { currentPassword } = req.body || {};
    if (!currentPassword) return res.status(400).json({ error: 'Informe currentPassword.' });

    const docRef = db.collection(USERS_COLLECTION).doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: 'Usuário não encontrado.' });
    const user = { id: doc.id, ...doc.data() };

    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Senha atual incorreta.' });

    await docRef.delete();
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro ao excluir.' });
  }
});

// Fallback SPA simples para servir index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
