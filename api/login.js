import { Resend } from 'resend';
import Stripe from 'stripe';
import { SignJWT } from 'jose';

const resend = new Resend(process.env.RESEND_API_KEY);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const FROM_EMAIL = 'HVACAutomate <hello@hvacautomate.com>';
const BASE_URL   = 'https://hvacautomate.com';

const PRICE_TIERS = {
  'price_1TXYAyEGdlEwtdrzU6J5fbvV': 'starter',
  'price_1TXYAyEGdlEwtdrz1iD4T1pW': 'pro',
  'price_1TXYAzEGdlEwtdrzKH9LfP2Z': 'agency',
};

// 14 days in ms
const TRIAL_DURATION_MS = 14 * 24 * 60 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { email } = req.body;
  if (!email) return res.redirect(302, '/login?error=missing_email');

  const to = email.trim().toLowerCase();

  try {
    // Look up customer in Stripe
    const customers = await stripe.customers.list({ email: to, limit: 1 });

    if (!customers.data.length) {
      return res.redirect(302, '/login?error=not_found');
    }

    const customer = customers.data[0];
    const name     = customer.name?.split(' ')[0] || 'there';
    const secret   = new TextEncoder().encode(process.env.JWT_SECRET);

    // ── Case 1: Active paid subscription ─────────────────────────────────────
    const subs = await stripe.subscriptions.list({ customer: customer.id, status: 'active', limit: 1 });

    if (subs.data.length) {
      const priceId = subs.data[0].items.data[0]?.price.id;
      const tier    = PRICE_TIERS[priceId] || 'starter';

      const token = await new SignJWT({ email: to, tier, customer_id: customer.id, name })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('365d')
        .sign(secret);

      await sendLoginEmail(to, name, `${BASE_URL}/dashboard?token=${token}`, false);
      return res.redirect(302, '/login?sent=1');
    }

    // ── Case 2: Active trial (no subscription yet) ────────────────────────────
    const meta       = customer.metadata || {};
    const isTrial    = meta.trial === 'true';
    const trialStart = parseInt(meta.trial_start || '0', 10);
    const trialAge   = Date.now() - trialStart;
    const trialValid = isTrial && trialAge < TRIAL_DURATION_MS;

    if (trialValid) {
      const tier      = meta.trial_tier || 'starter';
      const daysLeft  = Math.max(1, Math.ceil((TRIAL_DURATION_MS - trialAge) / 86400000));
      const expiresIn = `${daysLeft}d`;

      const token = await new SignJWT({ email: to, tier, trial: true, customer_id: customer.id, name })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(expiresIn)
        .sign(secret);

      await sendLoginEmail(to, name, `${BASE_URL}/dashboard?token=${token}`, true, daysLeft);
      return res.redirect(302, '/login?sent=1');
    }

    // ── Case 3: Trial expired, no subscription ────────────────────────────────
    if (isTrial && !trialValid) {
      return res.redirect(302, '/login?error=trial_expired');
    }

    // ── Case 4: Has a Stripe record but no subscription and no trial ──────────
    return res.redirect(302, '/login?error=no_subscription');

  } catch (err) {
    console.error('Login error:', err);
    return res.redirect(302, '/login?error=server_error');
  }
}

async function sendLoginEmail(to, name, dashboardUrl, isTrial, daysLeft) {
  const trialNote = isTrial
    ? `<p style="color:#94a3b8;font-size:13px;margin-top:16px;">Your trial has <strong style="color:#f97316;">${daysLeft} day${daysLeft === 1 ? '' : 's'}</strong> remaining. <a href="https://hvacautomate.com/#pricing" style="color:#f97316;">Upgrade to keep access →</a></p>`
    : `<p style="color:#94a3b8;font-size:13px;margin-top:16px;">This link expires in 365 days.</p>`;

  await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: 'your HVACAutomate login link',
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:40px 24px;background:#fff;">
        <p style="font-size:20px;font-weight:900;color:#0f2540;margin:0 0 24px;">HVAC<span style="color:#f97316">Automate</span></p>
        <p style="color:#334155;font-size:15px;line-height:1.7;margin:0 0 24px;">Hi ${name}, here's your dashboard link. Click it to access your template library.</p>
        <a href="${dashboardUrl}" style="display:inline-block;background:#f97316;color:#fff;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px;text-decoration:none;">Access My Dashboard →</a>
        ${trialNote}
      </div>`,
  });
}
