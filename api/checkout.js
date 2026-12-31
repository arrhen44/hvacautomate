// GET /api/checkout — starts Stripe Checkout for the $199/mo plan.
// Someone with a session pays on their existing customer, so the trial account
// becomes the paid one. Anyone else enters their email at checkout.
import { PLAN_PRICE, findCustomers, resolveAccess, sessionToken, stripe, verifyToken } from './_lib/access.js';
import { BASE_URL } from './_lib/email.js';

// branding_settings needs a newer API version than the installed library uses
const BRANDING_API_VERSION = '2025-09-30.clover';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');

  const session = await verifyToken(sessionToken(req)).catch(() => null);

  try {
    let customer;
    if (session) {
      const customers = await findCustomers(session.email, session.customer_id);
      const access = await resolveAccess(customers);
      // Never sell a second subscription to someone who already pays
      if (!access.error && !access.trial) return res.redirect(302, '/dashboard');
      customer = access.customerId || customers[0]?.id;
    }

    const checkout = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: PLAN_PRICE, quantity: 1 }],
      success_url: `${BASE_URL}/thank-you`,
      cancel_url: `${BASE_URL}/#pricing`,
      // The Stripe account is shared and shows its own name by default
      branding_settings: { display_name: 'HVACAutomate' },
      ...(customer && { customer }),
    }, { apiVersion: BRANDING_API_VERSION });
    return res.redirect(302, checkout.url);
  } catch (err) {
    console.error('Checkout error:', err);
    return res.redirect(302, '/login?error=server');
  }
}
