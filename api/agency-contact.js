import { NOTIFY_EMAIL, esc, sendEmail, trySendEmail } from './_lib/email.js';
import { spamReason } from './_lib/spam.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { first_name, last_name, agency_name, phone, email, message, source } = req.body || {};
  if (!email || !first_name) return res.redirect(302, '/thank-you?error=1');

  // No emails for spam. The error page shows our address in case it was a person.
  const spam = spamReason(req.body);
  if (spam) {
    console.warn('Contact form blocked:', spam);
    return res.redirect(302, '/thank-you?error=1');
  }

  const firstName = first_name.trim();
  const lastName  = (last_name   || '').trim();
  const agency    = (agency_name || '').trim();
  const to        = email.trim().toLowerCase();
  const msg       = (message || '').trim();
  const isAgency  = source !== 'demo';

  try {
    // Owner first: if this fails the lead is lost, so tell the visitor
    await sendEmail({
      to: NOTIFY_EMAIL,
      subject: `🔥 ${isAgency ? 'Agency inquiry' : 'Demo request'}: ${firstName} ${lastName} — ${agency}`,
      html: `
        <p><strong>New ${isAgency ? 'Agency Plan inquiry' : 'AI Front Desk demo request'}</strong></p>
        <p>
          Name: ${esc(firstName)} ${esc(lastName)}<br/>
          Company: ${esc(agency)}<br/>
          Phone: ${esc(phone || 'n/a')}<br/>
          Email: <a href="mailto:${esc(to)}">${esc(to)}</a>
        </p>
        ${msg ? `<p><strong>Message:</strong><br/>${esc(msg)}</p>` : ''}
        <p><em>Follow up within 1 business day.</em></p>
        <p><a href="mailto:${esc(to)}?subject=HVACAutomate">Reply to ${esc(firstName)} →</a></p>
      `,
    });

    // Auto-reply to prospect
    await trySendEmail({
      to,
      subject: "We got your message — someone from HVACAutomate will be in touch shortly",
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
  .box{background:#f8fafc;border-left:4px solid #f97316;border-radius:0 8px 8px 0;padding:14px 18px;margin:16px 0;}
  .box p{margin:0;font-size:14px;color:#475569;}
  .ftr{background:#0f2540;padding:20px 40px;}
  .ftr p{color:rgba(255,255,255,0.35);font-size:11px;margin:0;}
</style></head><body>
<div class="wrap">
  <div class="hdr"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="bdy">
    <p>Hi ${esc(firstName)},</p>
    <p>Thanks for reaching out about ${isAgency ? 'the HVACAutomate Agency plan' : 'the HVACAutomate AI Front Desk'}. We got your message and someone from our team will be in contact with you within 1 business day.</p>
    <div class="box">
      <p><strong>What to expect:</strong></p>
      <p style="margin-top:8px;">
        → A quick call or email to understand your needs<br/>
        → A demo of ${isAgency ? 'the white-label dashboard' : 'the AI front desk on calls like yours'}<br/>
        → Pricing and setup tailored to ${isAgency ? 'your client count' : 'your company'}
      </p>
    </div>
    <p>In the meantime, feel free to explore the setup guides at <a href="https://hvacautomate.com/follow-up-sms-templates" style="color:#f97316;">hvacautomate.com/follow-up-sms-templates</a>.</p>
    <p>Talk soon,<br/><strong>The HVACAutomate Team</strong></p>
    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;">P.S. If you have a specific timeline or need to move faster, reply directly to this email and we'll prioritize your demo.</p>
  </div>
  <div class="ftr"><p>© 2025 HVACAutomate · hvacautomate.com</p></div>
</div></body></html>`,
    });

    return res.redirect(302, '/thank-you?contact=1');
  } catch (err) {
    console.error('Agency contact error:', err);
    return res.redirect(302, '/thank-you?error=1');
  }
}
