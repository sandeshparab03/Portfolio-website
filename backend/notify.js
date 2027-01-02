// Emails you when someone uses the contact form (through Resend's HTTPS API).
// It never throws: if email fails or isn't configured, the message is still saved.
const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TG_CHAT = process.env.TELEGRAM_CHAT_ID;
const RESEND_KEY = process.env.RESEND_API_KEY;
const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL;  // must be the email you signed up to Resend with

async function notifyNewMessage({ name, email, message }) {
  if (!API_KEY || !TO) return; // not configured: skip quietly

  const safeName = name.replace(/[\r\n]+/g, ' ');
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        to: [TO],
        reply_to: email,                       // pressing Reply writes to the visitor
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

module.exports = { notifyNewMessage };