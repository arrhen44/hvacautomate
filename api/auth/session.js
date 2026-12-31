// GET /api/auth/session?token=… — turns an emailed access link into a session cookie
import { setSession, verifyToken } from '../_lib/access.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  try {
    await setSession(res, await verifyToken(req.query.token));
    return res.redirect(302, '/dashboard');
  } catch {
    return res.redirect(302, '/login?error=bad_link');
  }
}
