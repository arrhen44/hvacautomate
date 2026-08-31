// POST /api/auth/signup
// Creates account, hashes password into Stripe metadata, sets session cookie
import bcrypt from 'bcryptjs';
import Stripe from 'stripe';
import { SignJWT } from 'jose';
import { Resend } from 'resend';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL   = 'HVACAutomate <hello@hvacautomate.com>';
const NOTIFY_EMAIL = 'arrhen44@gmail.com';
const BASE_URL     = 'https://hvacautomate.com';
const TRIAL_DAYS   = 14;

const PRICE_TIERS = {
  'price_1TXYAyEGdlEwtdrzU6J5fbvV': 'starter',
  'price_1TXYAyEGdlEwtdrz1iD4T1pW': 'pro',
  'price_1TXYAzEGdlEwtdrzKH9LfP2Z': 'agency',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { first_name, last_name, business_name, phone, email, password } = req.body;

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
    // Check if email already has an account
    const existing = await stripe.customers.list({ email: to, limit: 1 });

    let customer;
    if (existing.data.length) {
      customer = existing.data[0];
      // Check if they already have a password (already signed up)
      if (customer.metadata?.password_hash) {
        return res.redirect(302, '/trial?error=already_exists');
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    const trialEnd     = Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000;

    if (customer) {
      // Update existing Stripe customer with password
      await stripe.customers.update(customer.id, {
        name: `${firstName} ${lastName}`.trim(),
        metadata: {
          ...customer.metadata,
          password_hash: passwordHash,
          trial:         'true',
          trial_tier:    'starter',
          trial_end:     String(trialEnd),
          business_name: business,
        },
      });
    } else {
      // Create new Stripe customer
      customer = await stripe.customers.create({
        email: to,
        name:  `${firstName} ${lastName}`.trim(),
        phone: phone || undefined,
        metadata: {
          password_hash: passwordHash,
          trial:         'true',
          trial_tier:    'starter',
          trial_end:     String(trialEnd),
          business_name: business,
        },
      });
    }

    // Set session cookie — never expires (we check trial_end server-side)
    const sessionToken = await makeSessionCookie(to, 'starter', customer.id, firstName, true);
    setCookie(res, sessionToken);

    // Welcome email (no attachment — just a link)
    const pdfUrl = `${BASE_URL}/hvac-revenue-leak-audit.pdf`;
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: "your HVACAutomate account is ready",
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;background:#fff;">
          <div style="background:#0f2540;padding:24px 40px;">
            <p style="font-size:18px;font-weight:900;color:#fff;margin:0;">HVAC<span style="color:#f97316;">Automate</span></p>
          </div>
          <div style="padding:40px;">
            <p style="color:#334155;font-size:15px;line-height:1.8;margin:0 0 16px;">Hi ${firstName},</p>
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
    await resend.emails.send({
      from: FROM_EMAIL,
      to: NOTIFY_EMAIL,
      subject: `New trial signup: ${firstName} ${lastName} — ${business}`,
      html: `<p><strong>New trial account created</strong></p>
             <p>Name: ${firstName} ${lastName}<br/>Business: ${business}<br/>Email: ${to}<br/>Trial ends: ${new Date(trialEnd).toDateString()}</p>`,
    });

    return res.redirect(302, '/dashboard');

  } catch (err) {
    console.error('Signup error:', err);
    return res.redirect(302, '/trial?error=server');
  }
}

async function makeSessionCookie(email, tier, customerId, name, isTrial) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  return new SignJWT({ email, tier, customer_id: customerId, name, trial: isTrial })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('365d')
    .sign(secret);
}

function setCookie(res, token) {
  res.setHeader('Set-Cookie',
    `ha_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${365 * 24 * 60 * 60}`
  );
}
