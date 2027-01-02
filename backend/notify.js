// Sends a phone notification through Telegram when someone uses the contact form.
// It never throws: if Telegram is down or not configured, the message is still saved.
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

async function notifyNewMessage({ name, email, message }) {
  if (!TOKEN || !CHAT_ID) return; // not configured: skip quietly

  const short = message.length > 500 ? message.slice(0, 500) + '...' : message;
  const text = `New portfolio message\n\nFrom: ${name}\nEmail: ${email}\n\n${short}`;

  try {
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error('Telegram notify failed:', res.status);
  } catch (err) {
    console.error('Telegram notify error:', err.message);
  }
}

module.exports = { notifyNewMessage };