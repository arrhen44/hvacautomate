import { Resend } from 'resend';
import { SignJWT } from 'jose';
import Stripe from 'stripe';

const resend       = new Resend(process.env.RESEND_API_KEY);
const stripe       = new Stripe(process.env.STRIPE_SECRET_KEY);
const FROM_EMAIL   = 'HVACAutomate <hello@hvacautomate.com>';
const NOTIFY_EMAIL = 'arrhen44@gmail.com';
const BASE_URL     = 'https://hvacautomate.com';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { first_name, last_name, business_name, phone, email } = req.body;
  if (!email || !first_name) return res.redirect(302, '/trial?error=missing');

  const firstName = first_name.trim();
  const lastName  = (last_name  || '').trim();
  const business  = (business_name || '').trim();
  const to        = email.trim().toLowerCase();

  // Create or find Stripe customer so /login can look them up later
  let stripeCustomerId = null;
  try {
    const existing = await stripe.customers.list({ email: to, limit: 1 });
    if (existing.data.length) {
      stripeCustomerId = existing.data[0].id;
      // Update metadata with trial info
      await stripe.customers.update(stripeCustomerId, {
        name: `${firstName} ${lastName}`.trim(),
        metadata: { trial: 'true', trial_tier: 'starter', business_name: business, trial_start: String(Date.now()) },
      });
    } else {
      const customer = await stripe.customers.create({
        email: to,
        name: `${firstName} ${lastName}`.trim(),
        phone: phone || undefined,
        metadata: { trial: 'true', trial_tier: 'starter', business_name: business, trial_start: String(Date.now()) },
      });
      stripeCustomerId = customer.id;
    }
  } catch (err) {
    console.error('Stripe customer create error:', err.message);
    // Continue even if Stripe fails — trial still works
  }

  // Generate 14-day trial JWT (starter tier, trial flag)
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  const token  = await new SignJWT({
    email: to,
    tier:  'starter',
    trial: true,
    name:  firstName,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('14d')       // expires in 14 days
    .sign(secret);

  const dashboardUrl = `${BASE_URL}/dashboard?token=${token}`;

  try {
    // Welcome + dashboard access email
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: "your HVACAutomate trial is ready — here's your access link",
      html: `
<!DOCTYPE html><html><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:0;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;}
  .hdr{background:#0f2540;padding:24px 40px;}
  .logo{font-size:18px;font-weight:900;color:#fff;}
  .logo span{color:#f97316;}
  .bdy{padding:40px;}
  p{color:#334155;font-size:15px;line-height:1.8;margin:0 0 16px;}
  .btn{display:inline-block;background:#f97316;color:#fff;padding:16px 32px;border-radius:8px;font-weight:700;font-size:16px;text-decoration:none;margin:8px 0 20px;}
  .box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:18px 22px;margin:18px 0;}
  .box p{margin:0;font-size:14px;color:#475569;}
  .check{color:#f97316;font-weight:900;margin-right:8px;}
  .trial-badge{display:inline-block;background:#dcfce7;color:#166534;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;margin-bottom:16px;}
  .ftr{background:#0f2540;padding:20px 40px;}
  .ftr p{color:rgba(255,255,255,0.35);font-size:11px;margin:0;}
  .ftr a{color:rgba(255,255,255,0.35);}
</style></head><body>
<div class="wrap">
  <div class="hdr"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="bdy">
    <div class="trial-badge">✓ 14-Day Free Trial — No Credit Card</div>
    <p>Hi ${firstName},</p>
    <p>Your HVACAutomate trial account is ready. Click below to access your full template library — all 5 templates, instant access, no credit card required.</p>
    <a href="${dashboardUrl}" class="btn">Access My Dashboard →</a>
    <div class="box">
      <p><strong>What's waiting for you:</strong></p>
      <p style="margin-top:10px;">
        <span class="check">⚡</span>Lead Response — 60-second auto-reply to every new lead<br/>
        <span class="check">📅</span>Appointment Reminders — 24h + 2h before every job<br/>
        <span class="check">⭐</span>Review Request — triggered 20 min after job close<br/>
        <span class="check">💰</span>Estimate Follow-Up — 3-touch sequence over 10 days<br/>
        <span class="check">❄️</span>Seasonal Campaign — spring and fall maintenance blast
      </p>
    </div>
    <p><strong>Start with the Lead Response template.</strong> Takes 15 minutes to set up and starts recovering leads the same day.</p>
    <p>Your trial runs for 14 days. We'll send you a note before it ends — no automatic charges, no surprises.</p>
    <p>Questions? Reply to this email. I check it personally.</p>
    <p>Let's get your first automation live today.</p>
    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;">
      P.S. Bookmark your dashboard link — it's your access for the full 14 days. If you lose it, reply to this email and I'll send a new one.
    </p>
  </div>
  <div class="ftr">
    <p>© 2025 HVACAutomate · <a href="${BASE_URL}">hvacautomate.com</a></p>
    <p style="margin-top:4px;">You're receiving this because you started a free trial.</p>
  </div>
</div></body></html>`,
    });

    // Day 12 reminder to upgrade before trial expires
    const upgradeDate = new Date();
    upgradeDate.setDate(upgradeDate.getDate() + 12);
    upgradeDate.setUTCHours(14, 0, 0, 0);

    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: 'your HVACAutomate trial ends in 2 days',
      scheduledAt: upgradeDate.toISOString(),
      html: `
<!DOCTYPE html><html><head><meta charset="UTF-8"/>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:0;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;}
  .hdr{background:#0f2540;padding:24px 40px;}
  .logo{font-size:18px;font-weight:900;color:#fff;}
  .logo span{color:#f97316;}
  .bdy{padding:40px;}
  p{color:#334155;font-size:15px;line-height:1.8;margin:0 0 16px;}
  .btn{display:inline-block;background:#f97316;color:#fff;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px;text-decoration:none;margin:8px 0 20px;}
  .ftr{background:#0f2540;padding:20px 40px;}
  .ftr p{color:rgba(255,255,255,0.35);font-size:11px;margin:0;}
</style></head><body>
<div class="wrap">
  <div class="hdr"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="bdy">
    <p>Hi ${firstName},</p>
    <p>Your HVACAutomate trial ends in 2 days.</p>
    <p>If the templates have been working for you, keep your access going with a Starter plan at $99/month. One recovered no-show pays for 5 months.</p>
    <a href="${BASE_URL}/#pricing" class="btn">Keep My Access — $99/mo →</a>
    <p>If you decide not to continue, your access will stop automatically in 2 days. No charges. No hassle.</p>
    <p>If you have questions or want to talk through whether it's right for your business — just reply to this email.</p>
    <p>Thanks for trying HVACAutomate.</p>
    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;">P.S. The Pro plan at $199/mo gives you 8 templates total including Invoice Nudge and Missed Call Text-Back. Worth it once you've got the first 5 running.</p>
  </div>
  <div class="ftr"><p>© 2025 HVACAutomate · hvacautomate.com</p></div>
</div></body></html>`,
    });

    // Owner notification
    await resend.emails.send({
      from: FROM_EMAIL,
      to: NOTIFY_EMAIL,
      subject: `New trial: ${firstName} ${lastName} — ${business}`,
      html: `<p><strong>New HVACAutomate free trial started</strong></p>
             <p>Name: ${firstName} ${lastName}<br/>Business: ${business}<br/>Phone: ${phone || 'n/a'}<br/>Email: ${to}</p>
             <p><em>Trial expires in 14 days. Upgrade reminder scheduled for Day 12.</em></p>`,
    });

    return res.redirect(302, '/thank-you?trial=1');
  } catch (err) {
    console.error('Trial error:', err);
    return res.redirect(302, '/trial?error=server');
  }
}
