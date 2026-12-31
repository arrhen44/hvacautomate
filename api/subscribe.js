import { Resend } from 'resend';

const PDF_URL      = 'https://hvacautomate.com/hvac-revenue-leak-audit.pdf'; // download link only
const NOTIFY_EMAIL = 'arrhen44@gmail.com';
const FROM_EMAIL   = 'HVACAutomate <hello@hvacautomate.com>';

// Schedule a date N days from now at 9am Eastern
function scheduleAt(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setUTCHours(14, 0, 0, 0); // 9am ET = 14:00 UTC (EST) / 13:00 UTC (EDT)
  return d.toISOString();
}

// ─── EMAIL HTML TEMPLATES ────────────────────────────────────────────────────

function emailWrap(body) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:0;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;}
  .hdr{background:#0f2540;padding:24px 40px;}
  .logo{font-size:18px;font-weight:900;color:#fff;}
  .logo span{color:#f97316;}
  .bdy{padding:40px;}
  p{color:#334155;font-size:15px;line-height:1.8;margin:0 0 18px;}
  .btn{display:inline-block;background:#f97316;color:#fff;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px;text-decoration:none;margin:8px 0 20px;}
  .box{background:#f8fafc;border-left:4px solid #f97316;border-radius:0 8px 8px 0;padding:14px 18px;margin:18px 0;}
  .box p{margin:0;font-size:14px;color:#475569;}
  .ps{font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;}
  .ftr{background:#0f2540;padding:20px 40px;}
  .ftr p{color:rgba(255,255,255,0.35);font-size:11px;margin:0;}
  .ftr a{color:rgba(255,255,255,0.35);}
</style></head><body><div class="wrap">
  <div class="hdr"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="bdy">${body}</div>
  <div class="ftr"><p>© 2025 HVACAutomate · <a href="https://hvacautomate.com">hvacautomate.com</a></p></div>
</div></body></html>`;
}

const emails = {

  welcome: (firstName) => ({
    subject: 'your hvac revenue leak audit (+ templates)',
    html: emailWrap(`
      <p>Hi ${firstName},</p>
      <p>Here it is — your HVAC Revenue Leak Audit, plus the 5 copy-paste templates.</p>
      <a href="${PDF_URL}" class="btn">Download the Audit + Templates →</a>
      <p>Start with Section 1 — the Lead Response Gap. It's the fastest fix and you can have it running before you go to bed tonight.</p>
      <div class="box"><p><strong>What's inside:</strong></p><p>
        → The Lead Response Gap + 60-second auto-reply template<br/>
        → The No-Show Drain + 2-touch reminder sequence<br/>
        → The Review Graveyard + post-job review request<br/>
        → The Cold Estimate File + 3-touch follow-up sequence<br/>
        → The Silent Season + seasonal maintenance campaign
      </p></div>
      <p>These templates are the manual version. Over the next few days I'll show you what the automated version looks like.</p>
      <p>Questions? Reply to this email. I read every one.</p>
      <p>Talk soon,<br/><strong>The HVACAutomate Team</strong></p>
      <p class="ps">P.S. Section 1 takes 10 minutes to set up and can be running by tonight.</p>
    `),
  }),

  day2: () => ({
    subject: "your biggest competitor isn't another HVAC company",
    html: emailWrap(`
      <p>Most HVAC owners think they're competing against the guy two miles away with the same trucks and same prices.</p>
      <p>They're not.</p>
      <p>Your biggest competitor is the first company that picks up the phone.</p>
      <p>Not the one with better reviews. Not the one with a nicer website. The one that responds in under 3 minutes.</p>
      <p>A study of 2,000 B2C service businesses found that leads contacted within 1 minute converted at 391% higher rates than those contacted after 5 minutes.</p>
      <p>One minute.</p>
      <p>The HVAC owner down the street isn't beating you on price or quality. He set up an auto-reply that contacts every new lead in 60 seconds while he's still on a call.</p>
      <p>You're losing those jobs before you even know they came in.</p>
      <p>The fix isn't working faster. It's automating the response so you don't have to.</p>
      <p>Talk soon,<br/><strong>The HVACAutomate Team</strong></p>
      <p class="ps">P.S. The Lead Response template in your audit sets up exactly this — a 60-second auto-reply to every new lead. If you haven't done it yet, tonight's a good night. <a href="https://hvacautomate.com/templates/lead-response" style="color:#f97316;">Set it up here →</a></p>
    `),
  }),

  day4: () => ({
    subject: 'the 20-minute routine that keeps HVAC schedules full',
    html: emailWrap(`
      <p>Here's something you can do today with zero tools.</p>
      <p>Every Friday afternoon, before you leave the job site, open your job list from the past 3 weeks.</p>
      <p>Find every customer who gave you a 5-star review, has a system 2-3 years old, and you haven't heard from in 60+ days.</p>
      <p>Send them this text:</p>
      <div class="box"><p>"Hey [Name], it's [Your Name] from [Company]. It's been a few months since we serviced your system — just checking in. We're offering a quick tune-up special this month. Want me to grab you a time slot before the rush hits?"</p></div>
      <p>That's it.</p>
      <p>Most HVAC owners have 50–200 past customers sitting in a job file. That list is a revenue source. It just needs a nudge.</p>
      <p>20 minutes. One text. Jobs booked.</p>
      <p>The automated version runs every spring and fall without you touching it. But you can start manually today.</p>
      <p>Talk soon,<br/><strong>The HVACAutomate Team</strong></p>
      <p class="ps">P.S. The Seasonal Campaign template automates exactly this. <a href="https://hvacautomate.com/templates/seasonal-campaign" style="color:#f97316;">Set it up here →</a></p>
    `),
  }),

  day6: () => ({
    subject: '12 reviews to 89 in 4 months',
    html: emailWrap(`
      <p>Mike runs a 6-tech HVAC operation in Phoenix.</p>
      <p>He does good work. His customers love him. He's been in business for 9 years.</p>
      <p>And for 9 years, he had 12 Google reviews.</p>
      <p>Not because his customers were unhappy. Because nobody ever asked them.</p>
      <p>Meanwhile, a competitor with a newer company and half the experience had 340 reviews and showed up first in every Google search.</p>
      <p>Mike started using an automated review request — triggered 20 minutes after job close, sent via SMS with a direct link to his Google profile.</p>
      <p>Four months later: 89 reviews. Showing up in searches he'd never ranked for before. 6 more inbound calls per week.</p>
      <p>He didn't get better at HVAC. He just stopped leaving the ask on the table.</p>
      <a href="https://hvacautomate.com/templates/review-request" class="btn">See the Review Request Setup →</a>
      <p class="ps">P.S. This is the template most HVAC owners set up first. It takes 15 minutes and starts collecting reviews the same day.</p>
    `),
  }),

  day8: () => ({
    subject: 'Dana cut her Sunday nights in half',
    html: emailWrap(`
      <p>Dana owns Premier HVAC Services in Atlanta. 4 techs, 8 years in business.</p>
      <p>Before HVACAutomate, she spent Sunday nights doing 3 things: texting appointment reminders for Monday, following up on estimates that had gone quiet, and chasing a customer who still hadn't paid.</p>
      <p>Every Sunday. Without fail. For years.</p>
      <p>She set up HVACAutomate on a Tuesday afternoon. By Wednesday morning, all three were running automatically.</p>
      <p>Her show rate went from 71% to 91% in the first month. She recovered 2 cold estimates that would have gone to competitors. And she got her Sunday nights back.</p>
      <p>"I used to think I'd need a VA to handle all this," she told me. "Turns out I just needed the right automations."</p>
      <p>HVACAutomate has a 14-day free trial. No credit card.</p>
      <a href="https://hvacautomate.com/#pricing" class="btn">Start Your Free Trial →</a>
      <p class="ps">P.S. The trial starts with all 5 templates from your audit — pre-built and ready to connect to your existing tools.</p>
    `),
  }),

  day10: () => ({
    subject: 'last chance to try this free',
    html: emailWrap(`
      <p>Quick note.</p>
      <p>HVACAutomate's 14-day free trial closes Friday.</p>
      <p>Here's what you get during the trial: all 5 templates from your audit running in your business. If you run 5 jobs in those 14 days, you'll have real data on what automated follow-up does for your show rate and review count.</p>
      <p>If it doesn't pay for itself, cancel. No charge.</p>
      <p>The math is simple. One recovered no-show pays for 5 months of HVACAutomate. One review request that turns into a referral pays for the year.</p>
      <p>You've already read the audit. You know where your business is leaking.</p>
      <p>HVACAutomate closes those leaks automatically, without you touching a thing.</p>
      <a href="https://hvacautomate.com/#pricing" class="btn">Start the 14-Day Free Trial →</a>
      <p class="ps">P.S. If you have questions before starting, reply to this email. I'll answer personally before Friday.</p>
    `),
  }),

};

// ─── HANDLER ─────────────────────────────────────────────────────────────────

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { first_name, last_name, business_name, phone, email } = req.body;

  if (!email || !first_name) return res.redirect(302, '/thank-you?error=1');

  const firstName = first_name.trim();
  const lastName  = (last_name  || '').trim();
  const business  = (business_name || '').trim();
  const to        = email.trim().toLowerCase();

  try {
    // Fire all 6 emails — welcome now, nurture sequence on schedule
    const sends = [
      // Email 1 — welcome with download link (immediate)
      resend.emails.send({ from: FROM_EMAIL, to, ...emails.welcome(firstName) }),

      // Email 2 — Belief Breaker (Day 2)
      resend.emails.send({ from: FROM_EMAIL, to, scheduledAt: scheduleAt(2), ...emails.day2() }),

      // Email 3 — Value Drop (Day 4)
      resend.emails.send({ from: FROM_EMAIL, to, scheduledAt: scheduleAt(4), ...emails.day4() }),

      // Email 4 — Story Bridge (Day 6)
      resend.emails.send({ from: FROM_EMAIL, to, scheduledAt: scheduleAt(6), ...emails.day6() }),

      // Email 5 — Proof (Day 8)
      resend.emails.send({ from: FROM_EMAIL, to, scheduledAt: scheduleAt(8), ...emails.day8() }),

      // Email 6 — Squeeze (Day 10)
      resend.emails.send({ from: FROM_EMAIL, to, scheduledAt: scheduleAt(10), ...emails.day10() }),

      // Owner notification
      resend.emails.send({
        from: FROM_EMAIL,
        to: NOTIFY_EMAIL,
        subject: `New lead: ${firstName} ${lastName} — ${business}`,
        html: `<p><strong>New HVACAutomate opt-in</strong></p>
               <p>Name: ${firstName} ${lastName}<br/>Business: ${business}<br/>Phone: ${phone || 'n/a'}<br/>Email: ${to}</p>
               <p><em>6-email nurture sequence scheduled via Resend.</em></p>`,
      }),
    ];

    await Promise.all(sends);

    return res.redirect(302, '/thank-you?audit=1');
  } catch (err) {
    console.error('Subscribe error:', err);
    return res.redirect(302, '/thank-you?error=1');
  }
}
