// POST /api/auth/login
// Verify email + password, set session cookie
import bcrypt from 'bcryptjs';
import Stripe from 'stripe';
import { SignJWT } from 'jose';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PRICE_TIERS = {
  'price_1TXYAyEGdlEwtdrzU6J5fbvV': 'starter',
  'price_1TXYAyEGdlEwtdrz1iD4T1pW': 'pro',
  'price_1TXYAzEGdlEwtdrzKH9LfP2Z': 'agency',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { email, password } = req.body;
  if (!email || !password) return res.redirect(302, '/login?error=missing');

  const to = email.trim().toLowerCase();

  try {
    // Look up customer
    const customers = await stripe.customers.list({ email: to, limit: 1 });
    if (!customers.data.length) {
      return res.redirect(302, '/login?error=not_found');
    }

    const customer  = customers.data[0];
    const meta      = customer.metadata || {};
    const name      = customer.name?.split(' ')[0] || 'there';

    // Check password hash exists (has an account)
    if (!meta.password_hash) {
      // Old magic-link user — redirect them to set a password
      return res.redirect(302, '/login?error=no_password');
    }

    // Verify password
    const valid = await bcrypt.compare(password, meta.password_hash);
    if (!valid) {
      return res.redirect(302, '/login?error=wrong_password');
    }

    // Determine tier and access
    let tier = 'starter';
    let accessDenied = false;
    let denialReason = '';

    // Check for active paid subscription first
    const subs = await stripe.subscriptions.list({ customer: customer.id, status: 'active', limit: 1 });
    if (subs.data.length) {
      const priceId = subs.data[0].items.data[0]?.price.id;
      tier = PRICE_TIERS[priceId] || 'starter';
    } else if (meta.trial === 'true') {
      // Check trial expiry
      const trialEnd = parseInt(meta.trial_end || '0', 10);
      if (Date.now() > trialEnd) {
        accessDenied = true;
        denialReason = 'trial_expired';
      } else {
        tier = meta.trial_tier || 'starter';
      }
    } else {
      accessDenied = true;
      denialReason = 'no_subscription';
    }

    if (accessDenied) {
      return res.redirect(302, `/login?error=${denialReason}`);
    }

    // Issue session cookie
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const token  = await new SignJWT({
      email:       to,
      tier,
      customer_id: customer.id,
      name,
      trial:       meta.trial === 'true',
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('365d')
      .sign(secret);

    res.setHeader('Set-Cookie',
      `ha_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${365 * 24 * 60 * 60}`
    );

    return res.redirect(302, '/dashboard');

  } catch (err) {
    console.error('Login error:', err);
    return res.redirect(302, '/login?error=server');
  }
}
