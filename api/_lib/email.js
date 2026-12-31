import { Resend } from 'resend';

export const FROM_EMAIL   = 'HVACAutomate <hello@hvacautomate.com>';
export const NOTIFY_EMAIL = 'arrhen44@gmail.com';
export const BASE_URL     = 'https://hvacautomate.com';

/** Send, and throw on failure: Resend reports API errors in the result instead of throwing. */
export async function sendEmail(message) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({ from: FROM_EMAIL, ...message });
  if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
  return data;
}

/** Send an email the request can succeed without. */
export async function trySendEmail(message) {
  try {
    await sendEmail(message);
    return true;
  } catch (err) {
    console.error(`Email not sent (${message.subject}):`, err.message);
    return false;
  }
}

/** Escape form input before it goes into email HTML. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}
