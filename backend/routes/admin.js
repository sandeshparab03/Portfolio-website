/* ============================================================
   ADMIN API  (only you can use it)
   POST   /api/admin/login          { password }  -> { ok, token }
   GET    /api/admin/messages       (token)       -> all messages, newest first
   PATCH  /api/admin/messages/:id   (token)       { read: true|false }
   DELETE /api/admin/messages/:id   (token)

   Set ADMIN_PASSWORD and ADMIN_TOKEN_SECRET in .env (see .env.example).
   ============================================================ */
const express = require('express');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');

const Message = require('../models/Message');

const router = express.Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const TOKEN_SECRET = process.env.ADMIN_TOKEN_SECRET || '';
const TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // you stay logged in for 2 hours

// ---------- helpers ----------

// Compare two strings without leaking timing information.
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function sign(data) {
  return crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
}

// A token is "<payload>.<signature>". The payload only holds an expiry time.
function createToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token) {
  if (typeof token !== 'string') return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  if (!safeEqual(signature, sign(payload))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return typeof exp === 'number' && exp > Date.now();
  } catch (e) {
    return false;
  }
}

// ---------- middleware ----------

// If the two secrets are missing, the admin area stays switched off.
router.use((req, res, next) => {
  if (!ADMIN_PASSWORD || !TOKEN_SECRET) {
    return res.status(503).json({ ok: false, error: 'Admin is not configured on the server.' });
  }
  next();
});

// Max 10 wrong passwords per IP every 15 minutes (successful logins are not counted).
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many attempts. Try again in 15 minutes.' },
});

function requireAdmin(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!verifyToken(token)) {
    return res.status(401).json({ ok: false, error: 'Please log in again.' });
  }
  next();
}

// Message ids are whole numbers (1, 2, 3...). Reject anything else early.
function validId(req, res, next) {
  const id = Number(req.params.id);
  if (!/^\d{1,10}$/.test(req.params.id) || id < 1 || id > 4294967295) {
    return res.status(400).json({ ok: false, error: 'Invalid message id.' });
  }
  req.messageId = id;
  next();
}

// ---------- routes ----------

router.post('/login', loginLimiter, (req, res) => {
  const password = req.body && req.body.password;
  if (typeof password !== 'string' || !safeEqual(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ ok: false, error: 'Wrong password.' });
  }
  res.json({ ok: true, token: createToken(), expiresInMinutes: TOKEN_TTL_MS / 60000 });
});

router.get('/messages', requireAdmin, async (req, res) => {
  try {
    const messages = await Message.list(500);
    const unread = messages.filter((m) => !m.read).length;
    res.json({ ok: true, total: messages.length, unread, messages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Could not load messages.' });
  }
});

router.patch('/messages/:id', requireAdmin, validId, async (req, res) => {
  try {
    if (!req.body || typeof req.body.read !== 'boolean') {
      return res.status(400).json({ ok: false, error: '"read" must be true or false.' });
    }
    const updated = await Message.setRead(req.messageId, req.body.read);
    if (!updated) return res.status(404).json({ ok: false, error: 'Message not found.' });
    res.json({ ok: true, message: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Could not update the message.' });
  }
});

router.delete('/messages/:id', requireAdmin, validId, async (req, res) => {
  try {
    const deleted = await Message.remove(req.messageId);
    if (!deleted) return res.status(404).json({ ok: false, error: 'Message not found.' });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Could not delete the message.' });
  }
});

module.exports = router;
