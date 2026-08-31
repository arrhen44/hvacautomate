import Stripe from 'stripe';
import { Resend } from 'resend';
import { SignJWT } from 'jose';

const stripe  = new Stripe(process.env.STRIPE_SECRET_KEY);
const resend  = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL    = 'HVACAutomate <hello@hvacautomate.com>';
const NOTIFY_EMAIL  = 'arrhen44@gmail.com';
const BASE_URL      = 'https://hvacautomate.com';

// Map Stripe price IDs → tiers
const PRICE_TIERS = {
  'price_1TXYAyEGdlEwtdrzU6J5fbvV': 'starter',   // $99/mo
  'price_1TXYAyEGdlEwtdrz1iD4T1pW': 'pro',        // $199/mo
  'price_1TXYAzEGdlEwtdrzKH9LfP2Z': 'agency',     // $299/mo
};

async function generateAccessToken(payload) {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET);
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('365d')
    .sign(secret);
}

async function sendOnboardingEmail(email, firstName, tier, token) {
  const dashboardUrl = `${BASE_URL}/dashboard?token=${token}`;

  const tierDetails = {
    starter: { name: 'Starter', templates: '5 core HVAC templates', price: '$99/mo' },
    pro:     { name: 'Pro',     templates: '20+ HVAC templates + custom requests', price: '$199/mo' },
    agency:  { name: 'Agency',  templates: 'Full library + white-label dashboard', price: '$299/mo' },
  };
  const plan = tierDetails[tier] || tierDetails.starter;

  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: `you're in — here's your HVACAutomate access link`,
    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:0;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;}
  .header{background:#0f2540;padding:28px 40px;}
  .logo{font-size:20px;font-weight:900;color:#fff;}
  .logo span{color:#f97316;}
  .body{padding:40px;}
  p{color:#334155;font-size:15px;line-height:1.75;margin:0 0 16px;}
  .cta-btn{display:inline-block;background:#f97316;color:#fff;padding:16px 32px;border-radius:8px;font-weight:700;font-size:16px;text-decoration:none;margin:8px 0 24px;}
  .plan-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:20px 24px;margin:20px 0;}
  .plan-box p{margin:0;font-size:14px;color:#475569;}
  .plan-box strong{color:#0f2540;font-size:15px;}
  .steps{display:flex;flex-direction:column;gap:12px;margin:20px 0;}
  .step{display:flex;gap:12px;align-items:flex-start;}
  .step-num{width:26px;height:26px;background:#0f2540;color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0;margin-top:1px;}
  .step p{margin:0;font-size:14px;color:#334155;}
  .footer{background:#0f2540;padding:24px 40px;}
  .footer p{color:rgba(255,255,255,0.4);font-size:12px;margin:0;}
  .footer a{color:rgba(255,255,255,0.4);}
</style>
</head>
<body>
<div class="wrap">
  <div class="header"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="body">
    <p>Hi ${firstName || 'there'},</p>
    <p>Your HVACAutomate account is ready. Click below to access your template library and get your first automation running today.</p>

    <a href="${dashboardUrl}" class="cta-btn">Access Your Dashboard →</a>

    <div class="plan-box">
      <p><strong>${plan.name} Plan — ${plan.price}</strong></p>
      <p style="margin-top:6px;">${plan.templates}</p>
    </div>

    <p><strong>Start here — takes 10 minutes:</strong></p>
    <div class="steps">
      <div class="step">
        <div class="step-num">1</div>
        <p>Open your dashboard and pick your first template (we recommend starting with the Lead Response template)</p>
      </div>
      <div class="step">
        <div class="step-num">2</div>
        <p>Follow the setup guide — connect your existing tools in a few clicks, no coding</p>
      </div>
      <div class="step">
        <div class="step-num">3</div>
        <p>Go live. Your automation runs in the background from this point forward</p>
      </div>
    </div>

    <p>Bookmark your dashboard link — it's your permanent access. If you lose it, reply to this email and I'll send a new one.</p>
    <p>Questions? Reply here. I check this inbox personally.</p>
    <p>Let's get your first automation live today.</p>

    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:24px;">
      P.S. The Lead Response template is the one most HVAC owners set up first. It fires a reply to every new lead in under 60 seconds — automatically. If you only do one thing today, do that one.
    </p>
  </div>
  <div class="footer">
    <p>© 2025 HVACAutomate · <a href="${BASE_URL}">hvacautomate.com</a></p>
    <p style="margin-top:6px;">You're receiving this because you subscribed to HVACAutomate.</p>
  </div>
</div>
</body>
</html>`,
  });
}

export const config = { api: { bodyParser: false } };

async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const rawBody = await getRawBody(req);
  const sig     = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature failed:', err.message);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const email   = session.customer_details?.email || session.customer_email;
    const name    = session.customer_details?.name || '';
    const firstName = name.split(' ')[0] || 'there';
    const customerId = session.customer;

    // Get subscription to determine tier
    let tier = 'starter';
    if (session.subscription) {
      const sub = await stripe.subscriptions.retrieve(session.subscription);
      const priceId = sub.items.data[0]?.price.id;
      tier = PRICE_TIERS[priceId] || 'starter';
    }

    try {
      const token = await generateAccessToken({
        email,
        tier,
        customer_id: customerId,
        name: firstName,
      });

      await sendOnboardingEmail(email, firstName, tier, token);

      // Notify owner
      await resend.emails.send({
        from: FROM_EMAIL,
        to: NOTIFY_EMAIL,
        subject: `New paying customer: ${name} — ${tier} plan`,
        html: `<p><strong>New HVACAutomate subscriber</strong></p>
               <p>Name: ${name}<br/>Email: ${email}<br/>Plan: ${tier}<br/>Stripe Customer: ${customerId}</p>`,
      });

      console.log(`Onboarded: ${email} on ${tier}`);
    } catch (err) {
      console.error('Onboarding error:', err);
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const sub   = event.data.object;
    const email = (await stripe.customers.retrieve(sub.customer)).email;
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: 'your HVACAutomate subscription has been cancelled',
      html: `<p>Hi, your subscription has been cancelled. Your access will remain active until the end of your current billing period. If this was a mistake, reply to this email and I'll sort it out.</p>`,
    });
  }

  res.status(200).json({ received: true });
}
