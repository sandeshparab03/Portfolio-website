// Alerts you about new contact-form messages by Telegram and/or email.
// Each channel is skipped if its settings are missing, and neither can break the form.
const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TG_CHAT = process.env.TELEGRAM_CHAT_ID;
const RESEND_KEY = process.env.RESEND_API_KEY;
const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL;  // must be the email you signed up to Resend with

console.log('Alerts configured:', {
  telegram: !!(TG_TOKEN && TG_CHAT),
  email: !!(RESEND_KEY && NOTIFY_EMAIL),
});

async function sendTelegram({ name, email, message }) {
  if (!TG_TOKEN || !TG_CHAT) return;
  const short = message.length > 500 ? message.slice(0, 500) + '...' : message;
  try {
    const res = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TG_CHAT,
        text: `New portfolio message\n\nFrom: ${name}\nEmail: ${email}\n\n${short}`,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error('Telegram notify failed:', res.status, await res.text());
  } catch (err) {
    console.error('Telegram notify error:', err.message);
  }
}

async function sendEmail({ name, email, message }) {
  if (!RESEND_KEY || !NOTIFY_EMAIL) return;
  const safeName = name.replace(/[\r\n]+/g, ' ');
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        to: [NOTIFY_EMAIL],
        reply_to: email,
        subject: `New portfolio message from ${safeName}`,
        text: `From: ${safeName}\nEmail: ${email}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error('Email notify failed:', res.status, await res.text());
  } catch (err) {
    console.error('Email notify error:', err.message);
  }
}

// Runs both at the same time; one failing never stops the other.
function notifyNewMessage(msg) {
  return Promise.allSettled([sendTelegram(msg), sendEmail(msg)]);
}

module.exports = { notifyNewMessage };