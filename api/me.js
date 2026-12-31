// GET /api/me — returns current user from session cookie, or 401/403
import { findCustomers, resolveAccess, verifyToken } from './_lib/access.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const cookies = parseCookies(req.headers.cookie || '');
  const token   = cookies['ha_session'] || cookies['ha_token']; // support legacy
  if (!token) return res.status(401).json({ error: 'no_session' });

  let session;
  try {
    session = await verifyToken(token);
  } catch {
    return res.status(401).json({ error: 'invalid_token' });
  }

  // Ask Stripe every time, so upgrades, cancellations and trial expiry apply
  // without logging in again.
  let access;
  try {
    access = await resolveAccess(await findCustomers(session.email, session.customer_id));
  } catch (err) {
    // Stripe unavailable — trust the signed session
    console.error('Access check failed:', err.message);
    access = { tier: session.tier, trial: session.trial === true, customerId: session.customer_id };
  }
  if (access.error) return res.status(403).json({ error: access.error });

  return res.status(200).json({
    email:       session.email,
    tier:        access.tier,
    name:        session.name,
    trial:       access.trial,
    customer_id: access.customerId,
  });
}

function parseCookies(str) {
  return Object.fromEntries(
    str.split(';').map(c => {
      const [k, ...v] = c.trim().split('=');
      return [k, v.join('=')];
    }).filter(([k]) => k)
  );
}
