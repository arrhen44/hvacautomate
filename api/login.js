// POST /api/login — emails a login link that works for one hour (no password needed)
import { findCustomers, firstNameOf, resolveAccess, signToken } from './_lib/access.js';
import { BASE_URL, esc, sendEmail } from './_lib/email.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { email } = req.body || {};
  if (!email) return res.redirect(302, '/login?error=missing_email');

  const to = email.trim().toLowerCase();

  try {
    const customers = await findCustomers(to);
    if (!customers.length) return res.redirect(302, '/login?error=not_found');

    const access = await resolveAccess(customers);
    if (access.error) return res.redirect(302, `/login?error=${access.error}`);

    const name  = firstNameOf(customers);
    const token = await signToken(
      { email: to, tier: access.tier, trial: access.trial, customer_id: access.customerId, name },
      '1h',
    );
    const daysLeft = access.trial ? Math.max(1, Math.ceil((access.trialEnd - Date.now()) / 86400000)) : 0;

    await sendLoginEmail(to, name, `${BASE_URL}/api/auth/session?token=${token}`, access.trial, daysLeft);
    return res.redirect(302, '/login?sent=1');
  } catch (err) {
    console.error('Login link error:', err);
    return res.redirect(302, '/login?error=server');
  }
}

async function sendLoginEmail(to, name, dashboardUrl, isTrial, daysLeft) {
  const trialNote = isTrial
    ? `<p style="color:#94a3b8;font-size:13px;margin-top:16px;">Your trial has <strong style="color:#f97316;">${daysLeft} day${daysLeft === 1 ? '' : 's'}</strong> remaining. <a href="https://hvacautomate.com/api/checkout" style="color:#f97316;">Upgrade to keep access →</a></p>`
    : `<p style="color:#94a3b8;font-size:13px;margin-top:16px;">This link expires in 1 hour.</p>`;

  await sendEmail({
    to,
    subject: 'your HVACAutomate login link',
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:40px 24px;background:#fff;">
        <p style="font-size:20px;font-weight:900;color:#0f2540;margin:0 0 24px;">HVAC<span style="color:#f97316">Automate</span></p>
        <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 24px;">Hi ${esc(name)}, here's your dashboard link. Click it to access your template library.</p>
        <a href="${dashboardUrl}" style="display:inline-block;background:#f97316;color:#fff;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px;text-decoration:none;">Access My Dashboard →</a>
        ${trialNote}
      </div>`,
  });
}
