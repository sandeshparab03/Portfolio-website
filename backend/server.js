require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const db = require('./db');
const Message = require('./models/Message');
const { notifyNewMessage } = require('./notify');

const app = express();
// Needed on Render/Railway so the rate limiter sees each visitor's real IP
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

if (!process.env.MYSQL_USER || !process.env.MYSQL_DATABASE) {
  console.error('Missing MYSQL_USER or MYSQL_DATABASE. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

// Websites allowed to call this API (comma-separated in .env)
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://127.0.0.1:5500,http://localhost:5500')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error('Origin not allowed'));
    },
  })
);
app.use(express.json({ limit: '10kb' }));

// Max 5 messages per IP per hour (stops spam)
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many messages. Please try again later.' },
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------- Routes ----------
app.get('/api/health', async (req, res) => {
  try {
    await Message.ping();
    res.json({ ok: true, db: true });
  } catch (err) {
    res.json({ ok: true, db: false });
  }
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  try {
    const { name, email, message, website } = req.body || {};

    // Honeypot: real users never fill this hidden field, bots do.
    if (website) return res.status(201).json({ ok: true });

    if ([name, email, message].some((v) => typeof v !== 'string')) {
      return res.status(400).json({ ok: false, error: 'Name, email and message are required.' });
    }

    const clean = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim(),
    };

    if (clean.name.length < 2 || clean.name.length > 80) {
      return res.status(400).json({ ok: false, error: 'Please enter your name (2-80 characters).' });
    }
    if (!EMAIL_RE.test(clean.email) || clean.email.length > 120) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
    }
    if (clean.message.length < 10 || clean.message.length > 2000) {
      return res.status(400).json({ ok: false, error: 'Message must be 10-2000 characters.' });
    }

    await Message.create({ ...clean, ip: req.ip });
    await Message.create({ ...clean, ip: req.ip });
    notifyNewMessage(clean);              // no "await": the visitor doesn't wait for it
    res.status(201).json({ ok: true });
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Could not send message. Please try again.' });
  }
});

// Admin area: login + view/manage messages (see routes/admin.js)
app.use('/api/admin', require('./routes/admin'));

// Unknown routes + errors (including CORS rejections)
app.use((req, res) => res.status(404).json({ ok: false, error: 'Not found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.message === 'Origin not allowed') {
    return res.status(403).json({ ok: false, error: 'Origin not allowed' });
  }
  console.error(err);
  res.status(500).json({ ok: false, error: 'Server error' });
});

// ---------- Start ----------
db.init()
  .then(() => {
    console.log('MySQL connected');
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MySQL connection failed:', err.message);
    process.exit(1);
  });
