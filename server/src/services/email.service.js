import { AppError } from '../utils/AppError.js';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

const consoleProvider = {
  async send({ to, subject, text }) {
    console.log(`\n--- Email to ${to} ---\nSubject: ${subject}\n\n${text}\n---\n`);
  },
};

const escapeHtml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const toHtml = (text) =>
  `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#2b1d14">${escapeHtml(
    text,
  )
    .split('\n\n')
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, '<br>')}</p>`)
    .join('')}</div>`;

export function createBrevoProvider({ apiKey, fromEmail, fromName, fetchImpl = fetch }) {
  return {
    async send({ to, subject, text }) {
      const response = await fetchImpl(BREVO_URL, {
        method: 'POST',
        headers: {
          'api-key': apiKey,
          'content-type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { email: fromEmail, name: fromName },
          to: [{ email: to }],
          subject,
          textContent: text,
          htmlContent: toHtml(text),
        }),
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        console.error(`Email to ${to} failed: ${response.status} ${detail}`);
        throw new AppError(
          502,
          'EMAIL_FAILED',
          'We could not send the email. Try again in a minute',
        );
      }
    },
  };
}

function providerFromEnv() {
  const { BREVO_API_KEY, EMAIL_FROM, EMAIL_FROM_NAME, NODE_ENV } = process.env;
  if (NODE_ENV === 'test' || !BREVO_API_KEY || !EMAIL_FROM) return consoleProvider;
  return createBrevoProvider({
    apiKey: BREVO_API_KEY,
    fromEmail: EMAIL_FROM,
    fromName: EMAIL_FROM_NAME || 'Student Marketplace',
  });
}

let provider = providerFromEnv();

export function setEmailProvider(nextProvider) {
  provider = nextProvider ?? consoleProvider;
}

export function sendEmail(message) {
  return provider.send(message);
}
