// GET /api/me — returns current user from session cookie, or 401
import { jwtVerify } from 'jose';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
  // Parse cookie
  const cookies = parseCookies(req.headers.cookie || '');
  const token   = cookies['ha_session'] || cookies['ha_token']; // support legacy

  if (!token) return res.status(401).json({ error: 'no_session' });

  try {
    const secret  = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    const isTrial    = payload.trial === true;
    const customerId = payload.customer_id;

    // For trial users: check expiry in Stripe
    if (isTrial && customerId) {
      try {
        const customer = await stripe.customers.retrieve(customerId);
        const trialEnd = parseInt(customer.metadata?.trial_end || '0', 10);
        if (trialEnd && Date.now() > trialEnd) {
          return res.status(403).json({ error: 'trial_expired' });
        }
      } catch {
        // Stripe unavailable — allow access
      }
    }

    return res.status(200).json({
      email:       payload.email,
      tier:        payload.tier,
      name:        payload.name,
      trial:       isTrial,
      customer_id: customerId,
    });
  } catch {
    return res.status(401).json({ error: 'invalid_token' });
  }
}

function parseCookies(str) {
  return Object.fromEntries(
    str.split(';').map(c => {
      const [k, ...v] = c.trim().split('=');
      return [k, decodeURIComponent(v.join('='))];
    }).filter(([k]) => k)
  );
}
