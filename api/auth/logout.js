// POST /api/auth/logout — clears the session cookie
export default function handler(req, res) {
  res.setHeader('Set-Cookie',
    'ha_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'
  );
  return res.redirect(302, '/login');
}
