// HVACAutomate — 5-email nurture sequence
// Day 0: Welcome (sent by Resend on opt-in — already built in api/subscribe.js)
// Day 2: Belief Breaker
// Day 4: Value Drop
// Day 6: Story Bridge
// Day 8: Proof
// Day 10: Squeeze (direct close)

export const sequence = [
  {
    day: 2,
    id: 'belief-breaker',
    subject: 'your biggest competitor isn\'t another HVAC company',
    preview: 'this one takes a second to land',
    html: `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:0;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;}
  .header{background:#0f2540;padding:24px 40px;}
  .logo{font-size:18px;font-weight:900;color:#fff;}
  .logo span{color:#f97316;}
  .body{padding:40px;}
  p{color:#334155;font-size:15px;line-height:1.8;margin:0 0 18px;}
  .footer{background:#0f2540;padding:20px 40px;}
  .footer p{color:rgba(255,255,255,0.35);font-size:11px;margin:0;}
</style>
</head>
<body>
<div class="wrap">
  <div class="header"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="body">
    <p>Most HVAC owners think they're competing against the guy two miles away with the same trucks and same prices.</p>
    <p>They're not.</p>
    <p>Your biggest competitor is the first company that picks up the phone.</p>
    <p>That's it. Not the one with better reviews. Not the one with a nicer website. The one that responds in under 3 minutes.</p>
    <p>A study of 2,000 B2C service businesses found that leads contacted within 1 minute converted at 391% higher rates than those contacted after 5 minutes.</p>
    <p>One minute.</p>
    <p>The HVAC owner down the street isn't beating you on price or quality. He set up an auto-reply that contacts every new lead in 60 seconds while he's still on a call.</p>
    <p>You're losing those jobs before you even know they came in.</p>
    <p>The fix isn't working faster. It's automating the response so you don't have to.</p>
    <p>Talk soon,<br/><strong>The HVACAutomate Team</strong></p>
    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;">P.S. The Lead Response template in your audit sets up exactly this — a 60-second auto-reply to every new lead. If you haven't done it yet, tonight's a good night. <a href="https://hvacautomate.com/templates/lead-response" style="color:#f97316;">Set it up here →</a></p>
  </div>
  <div class="footer"><p>© 2025 HVACAutomate · hvacautomate.com · <a href="{{unsubscribe}}" style="color:rgba(255,255,255,0.35);">Unsubscribe</a></p></div>
</div>
</body>
</html>`,
  },
  {
    day: 4,
    id: 'value-drop',
    subject: 'the 20-minute routine that keeps HVAC schedules full',
    preview: 'no software required',
    html: `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:0;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;}
  .header{background:#0f2540;padding:24px 40px;}
  .logo{font-size:18px;font-weight:900;color:#fff;}
  .logo span{color:#f97316;}
  .body{padding:40px;}
  p{color:#334155;font-size:15px;line-height:1.8;margin:0 0 18px;}
  .box{background:#f8fafc;border-left:4px solid #f97316;border-radius:0 8px 8px 0;padding:16px 20px;margin:20px 0;}
  .box p{margin:0;font-size:14px;color:#475569;}
  .footer{background:#0f2540;padding:20px 40px;}
  .footer p{color:rgba(255,255,255,0.35);font-size:11px;margin:0;}
</style>
</head>
<body>
<div class="wrap">
  <div class="header"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="body">
    <p>Here's something you can do today with zero tools.</p>
    <p>Every Friday afternoon, before you leave the job site, open your job list from the past 3 weeks.</p>
    <p>Find every customer who:</p>
    <p>1. Gave you a 5-star review (or said "great job" in person)<br/>2. Has a system that's 2-3 years old<br/>3. You haven't heard from in more than 60 days</p>
    <p>Send them this text:</p>
    <div class="box">
      <p>"Hey [Name], it's [Your Name] from [Company]. It's been a few months since we serviced your system — just checking in. We're offering a quick tune-up special this month. Want me to grab you a time slot before the rush hits?"</p>
    </div>
    <p>That's it.</p>
    <p>Most HVAC owners have 50–200 past customers sitting in a job file. That list is a revenue source. It just needs a nudge.</p>
    <p>20 minutes. One text. Jobs booked.</p>
    <p>The automated version of this is a maintenance reminder campaign that runs on its own every spring and fall. But you can start doing this manually today.</p>
    <p>Talk soon,<br/><strong>The HVACAutomate Team</strong></p>
    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;">P.S. The Seasonal Campaign template automates exactly this — your past customer list gets a message every March and September without you touching it. <a href="https://hvacautomate.com/templates/seasonal-campaign" style="color:#f97316;">Set it up here →</a></p>
  </div>
  <div class="footer"><p>© 2025 HVACAutomate · hvacautomate.com · <a href="{{unsubscribe}}" style="color:rgba(255,255,255,0.35);">Unsubscribe</a></p></div>
</div>
</body>
</html>`,
  },
  {
    day: 6,
    id: 'story-bridge',
    subject: '12 reviews to 89 in 4 months',
    preview: 'what Mike did differently',
    html: `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:0;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;}
  .header{background:#0f2540;padding:24px 40px;}
  .logo{font-size:18px;font-weight:900;color:#fff;}
  .logo span{color:#f97316;}
  .body{padding:40px;}
  p{color:#334155;font-size:15px;line-height:1.8;margin:0 0 18px;}
  .cta-btn{display:inline-block;background:#f97316;color:#fff;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px;text-decoration:none;margin:8px 0;}
  .footer{background:#0f2540;padding:20px 40px;}
  .footer p{color:rgba(255,255,255,0.35);font-size:11px;margin:0;}
</style>
</head>
<body>
<div class="wrap">
  <div class="header"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="body">
    <p>Mike runs a 6-tech HVAC operation in Phoenix.</p>
    <p>He does good work. His customers love him. He's been in business for 9 years.</p>
    <p>And for 9 years, he had 12 Google reviews.</p>
    <p>Not because his customers were unhappy. Because nobody ever asked them.</p>
    <p>After every job, Mike and his techs moved on to the next one. The customer was satisfied. The job was closed. The review never came.</p>
    <p>Meanwhile, a competitor with a newer company and half the experience had 340 reviews and showed up first in every Google search.</p>
    <p>Mike started using an automated review request — triggered 20 minutes after job close, sent via SMS with a direct link to his Google profile.</p>
    <p>Four months later: 89 reviews. Showing up in searches he'd never ranked for before. Averaging 6 more inbound calls per week.</p>
    <p>He didn't get better at HVAC. He just stopped leaving the ask on the table.</p>
    <p>If you want to set up the same thing, I'll show you exactly how.</p>
    <a href="https://hvacautomate.com/templates/review-request" class="cta-btn">See the Review Request Setup →</a>
    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;">P.S. The testimonials I get most often are about this one. HVAC owners are sitting on a goldmine of 5-star reviews they've never collected. This is the simplest fix in the whole kit.</p>
  </div>
  <div class="footer"><p>© 2025 HVACAutomate · hvacautomate.com · <a href="{{unsubscribe}}" style="color:rgba(255,255,255,0.35);">Unsubscribe</a></p></div>
</div>
</body>
</html>`,
  },
  {
    day: 8,
    id: 'proof',
    subject: 'Dana cut her Sunday nights in half',
    preview: 'this one is worth 2 minutes',
    html: `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:0;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;}
  .header{background:#0f2540;padding:24px 40px;}
  .logo{font-size:18px;font-weight:900;color:#fff;}
  .logo span{color:#f97316;}
  .body{padding:40px;}
  p{color:#334155;font-size:15px;line-height:1.8;margin:0 0 18px;}
  .cta-btn{display:inline-block;background:#f97316;color:#fff;padding:14px 28px;border-radius:8px;font-weight:700;font-size:15px;text-decoration:none;margin:8px 0;}
  .footer{background:#0f2540;padding:20px 40px;}
  .footer p{color:rgba(255,255,255,0.35);font-size:11px;margin:0;}
</style>
</head>
<body>
<div class="wrap">
  <div class="header"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="body">
    <p>Dana owns Premier HVAC Services in Atlanta. 4 techs, 8 years in business.</p>
    <p>Before HVACAutomate, she spent Sunday nights doing 3 things:</p>
    <p>Texting appointment reminders for Monday. Following up on 2 estimates that had gone quiet. Chasing a customer who still hadn't paid.</p>
    <p>Every Sunday. Without fail. For years.</p>
    <p>She set up HVACAutomate on a Tuesday afternoon. By Wednesday morning, all three were running automatically.</p>
    <p>Appointment reminders sent 24 hours and 2 hours before every job. Estimate follow-up sequence triggered after 48 hours of silence. Invoice nudge sent on day 3 and day 7 after close.</p>
    <p>Her show rate went from 71% to 91% in the first month.</p>
    <p>She recovered 2 cold estimates that month that would have gone to competitors.</p>
    <p>And she got her Sunday nights back.</p>
    <p>"I used to think I'd need a VA or an operations manager to handle all this," she told me. "Turns out I just needed the right automations."</p>
    <p>HVACAutomate is running a 14-day free trial right now. No credit card.</p>
    <a href="https://hvacautomate.com/#pricing" class="cta-btn">Start Your Free Trial →</a>
    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;">P.S. The trial starts with all 5 templates from your audit — pre-built, ready to connect to your existing tools. Most people are live the same day they sign up.</p>
  </div>
  <div class="footer"><p>© 2025 HVACAutomate · hvacautomate.com · <a href="{{unsubscribe}}" style="color:rgba(255,255,255,0.35);">Unsubscribe</a></p></div>
</div>
</body>
</html>`,
  },
  {
    day: 10,
    id: 'squeeze',
    subject: 'last chance to try this free',
    preview: 'the trial closes Friday',
    html: `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:0;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;}
  .header{background:#0f2540;padding:24px 40px;}
  .logo{font-size:18px;font-weight:900;color:#fff;}
  .logo span{color:#f97316;}
  .body{padding:40px;}
  p{color:#334155;font-size:15px;line-height:1.8;margin:0 0 18px;}
  .cta-btn{display:inline-block;background:#f97316;color:#fff;padding:16px 32px;border-radius:8px;font-weight:700;font-size:16px;text-decoration:none;margin:8px 0;}
  .value-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:20px 24px;margin:20px 0;}
  .value-box p{margin:0;font-size:14px;color:#475569;}
  .footer{background:#0f2540;padding:20px 40px;}
  .footer p{color:rgba(255,255,255,0.35);font-size:11px;margin:0;}
</style>
</head>
<body>
<div class="wrap">
  <div class="header"><div class="logo">HVAC<span>Automate</span></div></div>
  <div class="body">
    <p>Quick note.</p>
    <p>HVACAutomate's 14-day free trial closes Friday.</p>
    <p>Here's what you get during the trial:</p>
    <div class="value-box">
      <p>All 5 templates from your audit — appointment reminders, review requests, lead response, estimate follow-up, seasonal campaign — fully set up and running in your business. If you run 5 jobs in those 14 days, you'll have real data on what automated follow-up does for your show rate and review count.</p>
    </div>
    <p>If it doesn't pay for itself, cancel. No charge.</p>
    <p>The math is simple. One recovered no-show pays for 5 months of HVACAutomate. One review request that turns into a referral pays for the year.</p>
    <p>You've already read the audit. You know where your business is leaking.</p>
    <p>HVACAutomate closes those leaks automatically, without you touching a thing.</p>
    <a href="https://hvacautomate.com/#pricing" class="cta-btn">Start the 14-Day Free Trial →</a>
    <p style="font-size:13px;color:#94a3b8;border-top:1px solid #f1f5f9;padding-top:16px;margin-top:8px;">P.S. If you have questions before starting, reply to this email. I'll answer personally before Friday.</p>
  </div>
  <div class="footer"><p>© 2025 HVACAutomate · hvacautomate.com · <a href="{{unsubscribe}}" style="color:rgba(255,255,255,0.35);">Unsubscribe</a></p></div>
</div>
</body>
</html>`,
  },
];
