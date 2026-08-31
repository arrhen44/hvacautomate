import { Resend } from 'resend';

const resend       = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL   = 'HVACAutomate <hello@hvacautomate.com>';
const NOTIFY_EMAIL = 'arrhen44@gmail.com';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { first_name, last_name, agency_name, phone, email, message } = req.body;
  if (!email || !first_name) return res.redirect(302, '/#contact?error=missing');

  const firstName = first_name.trim();
  const lastName  = (last_name   || '').trim();
  const agency    = (agency_name || '').trim();
  const to        = email.trim().toLowerCase();
  const msg       = (message || '').trim();

  try {
    // Auto-reply to prospect
    await resend.emails.send({
      from: FROM_EMAIL,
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
    <p>Hi ${firstName},</p>
    <p>Thanks for reaching out about the HVACAutomate Agency plan. We got your message and someone from our team will be in contact with you within 1 business day.</p>
    <div class="box">
      <p><strong>What to expect:</strong></p>
      <p style="margin-top:8px;">
        → A quick call or email to understand your agency's needs<br/>
        → A custom demo of the white-label dashboard<br/>
        → Pricing and setup tailored to your client count
      </p>
    </div>
    <p>In the meantime, feel free to explore the standard template library at <a href="https://hvacautomate.com/dashboard" style="color:#f97316;">hvacautomate.com/dashboard</a> to get a sense of what your clients would experience.</p>
    <p>Talk soon,<br/><strong>The HVACAutomate Team</strong></p>
    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;">P.S. If you have a specific timeline or need to move faster, reply directly to this email and we'll prioritize your demo.</p>
  </div>
  <div class="ftr"><p>© 2025 HVACAutomate · hvacautomate.com</p></div>
</div></body></html>`,
    });

    // Owner notification with full details
    await resend.emails.send({
      from: FROM_EMAIL,
      to: NOTIFY_EMAIL,
      subject: `🔥 Agency inquiry: ${firstName} ${lastName} — ${agency}`,
      html: `
        <p><strong>New Agency Plan inquiry</strong></p>
        <p>
          Name: ${firstName} ${lastName}<br/>
          Agency: ${agency}<br/>
          Phone: ${phone || 'n/a'}<br/>
          Email: <a href="mailto:${to}">${to}</a>
        </p>
        ${msg ? `<p><strong>Message:</strong><br/>${msg}</p>` : ''}
        <p><em>Auto-reply sent to prospect. Follow up within 1 business day.</em></p>
        <p><a href="mailto:${to}?subject=HVACAutomate Agency Plan — Let's Talk">Reply to ${firstName} →</a></p>
      `,
    });

    return res.redirect(302, '/#contact-success');
  } catch (err) {
    console.error('Agency contact error:', err);
    return res.redirect(302, '/#contact?error=server');
  }
}
