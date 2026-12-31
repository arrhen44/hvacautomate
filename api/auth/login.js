// POST /api/auth/login
// Verify email + password, set session cookie
import bcrypt from 'bcryptjs';
import { findCustomers, firstNameOf, resolveAccess, setSession } from '../_lib/access.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { email, password } = req.body || {};
  if (!email || !password) return res.redirect(302, '/login?error=missing');

  const to = email.trim().toLowerCase();

  try {
    const customers = await findCustomers(to);
    if (!customers.length) return res.redirect(302, '/login?error=not_found');

    const hashes = customers.map(c => c.metadata?.password_hash).filter(Boolean);
    if (!hashes.length) return res.redirect(302, '/login?error=no_password');

    const matches = await Promise.all(hashes.map(hash => bcrypt.compare(password, hash)));
    if (!matches.includes(true)) return res.redirect(302, '/login?error=wrong_password');

    const access = await resolveAccess(customers);
    if (access.error) return res.redirect(302, `/login?error=${access.error}`);

    await setSession(res, {
      email: to,
      tier: access.tier,
      customer_id: access.customerId,
      name: firstNameOf(customers),
      trial: access.trial,
    });
    return res.redirect(302, '/dashboard');
  } catch (err) {
    console.error('Login error:', err);
    return res.redirect(302, '/login?error=server');
  }
}
