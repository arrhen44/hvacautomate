// POST /api/auth/signup
// Creates account, hashes password into Stripe metadata, sets session cookie
import bcrypt from 'bcryptjs';
import { TRIAL_DAYS, findCustomers, resolveAccess, setSession, stripe } from '../_lib/access.js';
import { BASE_URL, NOTIFY_EMAIL, esc, trySendEmail } from '../_lib/email.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { first_name, last_name, business_name, phone, email, password } = req.body || {};

  if (!email || !password || !first_name) {
    return res.redirect(302, '/trial?error=missing');
  }
  if (password.length < 8) {
    return res.redirect(302, '/trial?error=short_password');
  }

  const to        = email.trim().toLowerCase();
  const firstName = first_name.trim();
  const lastName  = (last_name  || '').trim();
  const business  = (business_name || '').trim();

  try {
    const existing = await findCustomers(to);
    if (existing.some(c => c.metadata?.password_hash)) {
      return res.redirect(302, '/trial?error=already_exists');
    }
    // A paying customer without a password must prove they own the inbox
    // before getting in, so send them to the emailed login link.
    const access = await resolveAccess(existing);
    if (!access.error && !access.trial) {
      return res.redirect(302, '/login?error=no_password');
    }

    const trialEnd = Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000;
    const metadata = {
      password_hash: await bcrypt.hash(password, 10),
      trial:         'true',
      trial_tier:    'starter',
      trial_end:     String(trialEnd),
      business_name: business,
    };

    let customer = existing[0];
    if (customer) {
      // May belong to another product on this Stripe account: only add metadata
      await stripe.customers.update(customer.id, { metadata });
    } else {
      customer = await stripe.customers.create({
        email: to,
        name:  `${firstName} ${lastName}`.trim(),
        phone: phone ? phone.trim().slice(0, 20) : undefined,
        metadata,
      });
    }

    await setSession(res, {
      email: to, tier: 'starter', customer_id: customer.id, name: firstName, trial: true,
    });

    // The account exists from here on, so an email failure must not fail signup

    // Welcome email (no attachment — just a link)
    const pdfUrl = `${BASE_URL}/hvac-revenue-leak-audit.pdf`;
    await trySendEmail({
      to,
      subject: "your HVACAutomate account is ready",
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;background:#fff;">
          <div style="background:#0f2540;padding:24px 40px;">
            <p style="font-size:18px;font-weight:900;color:#fff;margin:0;">HVAC<span style="color:#f97316;">Automate</span></p>
          </div>
          <div style="padding:40px;">
            <p style="color:#334155;font-size:15px;line-height:1.8;margin:0 0 16px;">Hi ${esc(firstName)},</p>
            <p style="color:#334155;font-size:15px;line-height:1.8;margin:0 0 16px;">Your account is live. You have <strong>14 days of free access</strong> — no credit card needed.</p>
            <p style="color:#334155;font-size:15px;line-height:1.8;margin:0 0 24px;">Go to <a href="${BASE_URL}/login" style="color:#f97316;font-weight:700;">hvacautomate.com/login</a> anytime to access your dashboard with your email and password.</p>
            <a href="${pdfUrl}" style="display:inline-block;background:#f97316;color:#fff;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px;text-decoration:none;margin-bottom:24px;">Download Your Free HVAC Audit →</a>
            <p style="color:#94a3b8;font-size:13px;border-top:1px solid #f1f5f9;padding-top:16px;margin:0;">Your trial runs for 14 days. We'll remind you before it ends — no surprise charges.</p>
          </div>
          <div style="background:#0f2540;padding:20px 40px;">
            <p style="color:rgba(255,255,255,0.35);font-size:11px;margin:0;">© 2025 HVACAutomate · hvacautomate.com</p>
          </div>
        </div>`,
    });

    // Owner notification
    await trySendEmail({
      to: NOTIFY_EMAIL,
      subject: `New trial signup: ${firstName} ${lastName} — ${business}`,
      html: `<p><strong>New trial account created</strong></p>
             <p>Name: ${esc(firstName)} ${esc(lastName)}<br/>Business: ${esc(business)}<br/>Phone: ${esc(phone || 'n/a')}<br/>Email: ${esc(to)}<br/>Trial ends: ${new Date(trialEnd).toDateString()}</p>`,
    });

    return res.redirect(302, '/dashboard');

  } catch (err) {
    console.error('Signup error:', err);
    return res.redirect(302, '/trial?error=server');
  }
}
