export interface TemplateStep {
  title: string;
  detail: string;
  tip?: string;
  code?: string; // copy-paste message/script
  codeLabel?: string;
}

export interface TemplateFaq {
  q: string;
  a: string;
}

export interface Template {
  id: string;
  title: string;
  category: string;
  icon: string;
  tier: 'starter' | 'pro' | 'agency';
  tagline: string;
  description: string;
  impact: string;
  impactDetail: string;
  timeToSetup: string;
  blueprintFile: string;          // Make.com import file
  zapierApps: string[];           // Apps shown in Zapier deep link
  tools: { name: string; free: boolean; link: string }[];
  prereqs: string[];
  steps: TemplateStep[];
  messages: { label: string; text: string }[];
  faqs: TemplateFaq[];
  proTip: string;
}

export const templates: Template[] = [
  // ─── 1. LEAD RESPONSE ────────────────────────────────────────────────────
  {
    id: 'lead-response',
    blueprintFile: '/blueprints/lead-response.json',
    zapierApps: ['webhook','twilio'],
    title: 'Lead Response — 60 Seconds',
    category: 'Lead Generation',
    icon: '⚡',
    tier: 'starter',
    tagline: 'Auto-reply to every new lead in under 60 seconds — even when you\'re on a job.',
    description: 'Studies show 78% of customers hire the first company that responds to their inquiry. This template fires an automated SMS reply the moment a new lead comes in — from your website form, Google Business profile, or any lead source. You stop losing jobs to competitors simply because they picked up the phone first.',
    impact: '391% higher conversion rate',
    impactDetail: 'when a lead is contacted within 1 minute vs 5+ minutes (source: Lead Response Management Study)',
    timeToSetup: '15 minutes',
    tools: [
      { name: 'Zapier (free tier)', free: true, link: 'https://zapier.com' },
      { name: 'Twilio (SMS — ~$1/mo to start)', free: false, link: 'https://twilio.com' },
      { name: 'Google Business Profile (free)', free: true, link: 'https://business.google.com' },
    ],
    prereqs: [
      'A Zapier account (free tier works)',
      'A Twilio account with a phone number (~$1/month for the number)',
      'Your lead source connected (website form, Google Business, or any other)',
    ],
    steps: [
      {
        title: 'Set up your Twilio SMS number',
        detail: 'Go to twilio.com → sign up free → buy a local phone number (~$1/month). This is the number that sends the auto-reply SMS. Save the Account SID, Auth Token, and phone number — you\'ll need them in Zapier.',
        tip: 'Use a local area code matching your city. Customers are more likely to reply to a local number than an 800 number.',
      },
      {
        title: 'Create a new Zap in Zapier',
        detail: 'In Zapier, click "Create Zap". Set the Trigger app to wherever your leads come from — common options: Google Forms, Typeform, Gravity Forms (WordPress), or use "Webhooks by Zapier" if your website already sends a POST request when someone submits a form.',
        tip: 'If your leads come through your Google Business Profile call button, use the "New Missed Call" trigger with Google Voice or a Google Business integration.',
      },
      {
        title: 'Connect your lead source trigger',
        detail: 'Test the trigger by submitting a test lead. Zapier will capture the data. Make sure the phone number field is included — you\'ll need it to send the SMS. If your form doesn\'t collect phone numbers, switch the outreach to email (use Gmail instead of Twilio in step 4).',
      },
      {
        title: 'Add the Twilio SMS action',
        detail: 'Add an action step → choose "Twilio" → "Send SMS". Connect your Twilio account using the SID and Auth Token from step 1. Set the "To" field to the lead\'s phone number from your trigger data. Set the "From" field to your Twilio number. Paste the message below into the "Body" field.',
        code: `Hi [First Name], this is [Your Name] from [Company Name]. Got your message — we're on it. One of our techs will call you back within 15 minutes. In the meantime, what's the issue you're dealing with today?`,
        codeLabel: 'Auto-reply SMS — copy this exactly',
        tip: 'Replace [First Name], [Your Name], and [Company Name] with Zapier\'s dynamic fields (click the + icon in the field to insert data from your trigger).',
      },
      {
        title: 'Add a follow-up step (optional but recommended)',
        detail: 'Add a second action: "Delay by Zapier" → 4 hours. Then another Twilio SMS with the follow-up message below. This catches anyone who didn\'t respond to the first message.',
        code: `Hey [First Name], just following up from [Company Name]. We haven't been able to reach you yet — are you still looking for help with your HVAC? Reply here or call us at [Your Phone].`,
        codeLabel: '4-hour follow-up SMS',
      },
      {
        title: 'Test and turn on',
        detail: 'Submit a test lead. Within 60 seconds, you should receive the SMS on your personal phone (use your own number for testing). Verify the message looks correct, then turn the Zap on. You\'re live.',
        tip: 'Turn the Zap on from the Zapier dashboard. It will now run 24/7 — no action required from you.',
      },
    ],
    messages: [
      {
        label: 'Instant auto-reply (send immediately)',
        text: `Hi [First Name], this is [Your Name] from [Company Name]. Got your message — we're on it. One of our techs will call you back within 15 minutes. In the meantime, what's the issue you're dealing with today?`,
      },
      {
        label: '4-hour follow-up (if no response)',
        text: `Hey [First Name], just following up from [Company Name]. We haven't been able to reach you yet — are you still looking for help with your HVAC? Reply here or call us at [Your Phone].`,
      },
      {
        label: 'Next-day final follow-up',
        text: `Hi [First Name], last check-in from [Company Name] about your HVAC issue. We have a tech available tomorrow if you still need help. Just reply here or call [Your Phone] to get scheduled.`,
      },
    ],
    faqs: [
      { q: 'What if I don\'t want to use Twilio?', a: 'Use Gmail instead — replace the Twilio action with a Gmail action to send an email. Less effective than SMS (open rates are lower) but it works and costs nothing extra.' },
      { q: 'What if my leads come from multiple sources?', a: 'Create a separate Zap for each source, or use "Webhooks by Zapier" to funnel everything into one trigger. Most lead gen platforms (Thumbtack, Angi, HomeAdvisor) also have direct Zapier integrations.' },
      { q: 'Will this work while I\'m on a job?', a: 'Yes — Zapier runs in the cloud. The automation fires regardless of whether you\'re available. That\'s the whole point.' },
      { q: 'What if the lead\'s phone number is in a weird format?', a: 'Add a "Formatter by Zapier" step between your trigger and the Twilio action. Use "Phone > Format" to normalize the number to E.164 format (+1XXXXXXXXXX) that Twilio requires.' },
    ],
    proTip: 'Add your two nearest available time slots to the first message: "We have openings tomorrow at 9am and 2pm — want me to hold one?" This closes the appointment in one exchange instead of a back-and-forth.',
  },

  // ─── 2. APPOINTMENT REMINDER ──────────────────────────────────────────────
  {
    id: 'appointment-reminder',
    blueprintFile: '/blueprints/appointment-reminder.json',
    zapierApps: ['webhook','twilio','delay'],
    title: 'Appointment Reminder Sequence',
    category: 'Operations',
    icon: '📅',
    tier: 'starter',
    tagline: 'Slash no-shows by 60% with automated 24h and 2h reminders.',
    description: 'No-shows waste your most expensive resource: your tech\'s time. A 2-touch reminder sequence — one the day before, one 2 hours before — eliminates most of them. This template fires both automatically the moment an appointment is booked, with zero manual work from you.',
    impact: '40–60% reduction in no-shows',
    impactDetail: 'based on average results across HVAC businesses using 2-touch reminder sequences',
    timeToSetup: '20 minutes',
    tools: [
      { name: 'Zapier (free tier)', free: true, link: 'https://zapier.com' },
      { name: 'Twilio (SMS)', free: false, link: 'https://twilio.com' },
      { name: 'Your scheduling tool (ServiceTitan, Housecall Pro, Google Calendar, etc.)', free: false, link: 'https://zapier.com/apps/categories/calendar' },
    ],
    prereqs: [
      'Zapier account',
      'Twilio account with phone number',
      'Your scheduling software connected to Zapier (ServiceTitan, Housecall Pro, or Google Calendar all have Zapier integrations)',
    ],
    steps: [
      {
        title: 'Create a Zap triggered by "New Appointment"',
        detail: 'In Zapier, set the trigger to your scheduling tool. For ServiceTitan use "New Job". For Housecall Pro use "New Job". For Google Calendar use "New Event". Test with a real appointment to verify the customer phone number is being captured.',
      },
      {
        title: 'Add a "Delay Until" step for the 24h reminder',
        detail: 'Add action → "Delay by Zapier" → "Delay Until". Set it to delay until 24 hours before the appointment start time. Use the appointment date/time field from your trigger and subtract 24 hours. This ensures the reminder fires at exactly the right moment regardless of when the job was booked.',
        tip: 'If the appointment is less than 24 hours away when booked, Zapier will send the reminder immediately. That\'s fine — the customer still gets notified.',
      },
      {
        title: 'Send the 24h reminder SMS',
        detail: 'After the delay, add a Twilio SMS action. Use the customer\'s phone number from your trigger. Paste the 24h reminder message.',
        code: `Hi [First Name], just a reminder that [Tech Name] from [Company Name] is scheduled to arrive tomorrow between [Time Window]. Reply YES to confirm or call [Phone] if you need to reschedule. See you tomorrow!`,
        codeLabel: '24-hour reminder SMS',
      },
      {
        title: 'Add a second "Delay Until" for the 2h reminder',
        detail: 'Add another "Delay Until" step — this time set it to 2 hours before the appointment time. This second touch is the most impactful one. At 2 hours out, the customer either confirms or reschedules — giving you time to fill the slot if needed.',
      },
      {
        title: 'Send the 2h reminder SMS',
        detail: 'Add another Twilio action with the 2-hour message. Include the tech\'s name and a real ETA if possible.',
        code: `Hey [First Name], [Tech Name] is on his way and should arrive around [Arrival Time]. You can call us at [Phone] if anything comes up. See you soon!`,
        codeLabel: '2-hour day-of reminder SMS',
      },
      {
        title: 'Test and activate',
        detail: 'Book a test appointment in your scheduling tool. Verify the Zap fires and the messages look correct. Then turn the Zap on — it runs automatically for every appointment from this point forward.',
        tip: 'Run a test with an appointment 30 minutes in the future to verify the timing logic. Delete the test appointment after.',
      },
    ],
    messages: [
      {
        label: '24-hour reminder',
        text: `Hi [First Name], just a reminder that [Tech Name] from [Company Name] is scheduled to arrive tomorrow between [Time Window]. Reply YES to confirm or call [Phone] if you need to reschedule. See you tomorrow!`,
      },
      {
        label: '2-hour day-of reminder',
        text: `Hey [First Name], [Tech Name] is on his way and should arrive around [Arrival Time]. You can call us at [Phone] if anything comes up. See you soon!`,
      },
      {
        label: 'No-response follow-up (if no confirmation received)',
        text: `Hi [First Name], we haven't heard back to confirm your appointment tomorrow with [Company Name]. We're holding your spot — please confirm by replying YES or call [Phone] if you need to reschedule. We'll release the slot in 2 hours if we don't hear from you.`,
      },
    ],
    faqs: [
      { q: 'What if the appointment time changes?', a: 'If you update the appointment in your scheduling tool, you\'ll need to re-trigger the Zap. Most tools have an "Updated Job" trigger — you can create a second Zap for that event and cancel/resend reminders accordingly.' },
      { q: 'What if the customer doesn\'t reply to the confirmation?', a: 'Add an optional 3rd step: if no reply within 4 hours of the 24h message, send a final "please confirm" nudge. Zapier\'s "Filter" step can check for this.' },
      { q: 'Can I do email instead of SMS?', a: 'Yes — replace Twilio with Gmail. Email reminders work but have lower open rates (~25%) vs SMS (~98%). For appointments, SMS is strongly recommended.' },
    ],
    proTip: 'Add a "Reply YES to confirm" to the 24-hour message and set up a Twilio webhook to log confirmations. This gives you a real-time no-show risk dashboard for the next day.',
  },

  // ─── 3. REVIEW REQUEST ────────────────────────────────────────────────────
  {
    id: 'review-request',
    blueprintFile: '/blueprints/review-request.json',
    zapierApps: ['webhook','twilio','delay'],
    title: 'Post-Job Review Request',
    category: 'Reputation',
    icon: '⭐',
    tier: 'starter',
    tagline: 'Capture 5-star reviews at the exact moment customers are happiest — 20 minutes after job close.',
    description: 'Most HVAC businesses leave reviews on the table because they ask too late. The peak satisfaction window is 20–30 minutes after a job is completed. This template sends a review request automatically at that moment — with a direct link to your Google profile so it takes the customer 30 seconds, not 3 minutes.',
    impact: '3× more Google reviews per month',
    impactDetail: 'average result for HVAC businesses switching from manual to automated review requests',
    timeToSetup: '15 minutes',
    tools: [
      { name: 'Zapier (free tier)', free: true, link: 'https://zapier.com' },
      { name: 'Twilio (SMS)', free: false, link: 'https://twilio.com' },
      { name: 'Google Business Profile (free)', free: true, link: 'https://business.google.com' },
    ],
    prereqs: [
      'Your Google Business Profile short review link (instructions below)',
      'Zapier + Twilio set up',
      'Your job management software connected to Zapier',
    ],
    steps: [
      {
        title: 'Get your Google review short link',
        detail: 'Search your business name on Google → click "Write a review" → copy the URL from your browser. It will look like: https://g.page/r/XXXXXXXX/review. Shorten it at bit.ly so it fits cleanly in an SMS (example: bit.ly/yourbizreviews).',
        tip: 'Test the link yourself first. It should open directly to the Google review box without requiring the customer to search for your business.',
      },
      {
        title: 'Create a Zap triggered by "Job Completed"',
        detail: 'In Zapier, use the "Job Completed" or "Invoice Sent" trigger from your scheduling tool (ServiceTitan, Housecall Pro, etc.). If your tool doesn\'t have this trigger, use "New Row in Google Sheets" — maintain a simple sheet where techs mark jobs complete.',
      },
      {
        title: 'Add a 20-minute delay',
        detail: 'Add a "Delay by Zapier" → "Delay For" → 20 minutes. This is critical — sending immediately feels robotic. At 20 minutes the customer is home, the tech has left, and they\'re still in the "that went well" mindset.',
        tip: 'Don\'t extend this delay past 2 hours. After that, the emotional window closes and response rates drop significantly.',
      },
      {
        title: 'Send the review request SMS',
        detail: 'Add a Twilio SMS action after the delay. Paste the message below, inserting your Google review link.',
        code: `Hi [First Name], it's [Your Name] from [Company Name]. Hope everything's running great! If [Tech Name] took good care of you today, we'd really appreciate a quick Google review — it takes about 30 seconds and means the world to a small business like ours. [Your Google Review Link]. Thank you!`,
        codeLabel: 'Post-job review request SMS',
        tip: 'Personalize with the tech\'s actual name. "Did Marcus take good care of you?" outperforms generic requests by 40%.',
      },
      {
        title: 'Test and activate',
        detail: 'Mark a test job as complete. After 20 minutes, verify the SMS arrives. Check that your review link works and opens directly to the Google review box. Turn the Zap on.',
      },
    ],
    messages: [
      {
        label: 'Post-job review request (20 min after close)',
        text: `Hi [First Name], it's [Your Name] from [Company Name]. Hope everything's running great! If [Tech Name] took good care of you today, we'd really appreciate a quick Google review — it takes about 30 seconds and means the world to a small business like ours. [Your Google Review Link]. Thank you!`,
      },
      {
        label: 'Follow-up for non-responders (3 days later)',
        text: `Hi [First Name], just wanted to check in from [Company Name]. How's everything running since [Tech Name]'s visit? If you have 30 seconds, a Google review would really help us out: [Review Link]. Thanks again for your business!`,
      },
    ],
    faqs: [
      { q: 'What if I get a bad review?', a: 'A bad review is information, not a disaster. Respond professionally, offer to make it right, and contact the customer directly. One bad review among 50 good ones barely moves the needle.' },
      { q: 'Can I filter out unhappy customers?', a: 'Add an optional first step: send an internal SMS to yourself asking "Rate this job: reply 1-5". If the reply is 4-5, trigger the review request. If it\'s 1-3, trigger a service recovery workflow instead.' },
      { q: 'Does this violate Google\'s review policies?', a: 'No — asking customers for honest reviews is explicitly allowed. What\'s not allowed is offering incentives or only asking happy customers. This template asks everyone, which keeps it compliant.' },
    ],
    proTip: 'Create a simple Google Sheets tracker: Job Date | Customer | Review Requested | Review Received. Check it weekly. It shows you your review conversion rate and which techs get the most reviews — useful for team incentives.',
  },

  // ─── 4. ESTIMATE FOLLOW-UP ────────────────────────────────────────────────
  {
    id: 'estimate-followup',
    blueprintFile: '/blueprints/estimate-followup.json',
    zapierApps: ['google-sheets','twilio','gmail'],
    title: 'Estimate Follow-Up (3-Touch)',
    category: 'Sales',
    icon: '💰',
    tier: 'starter',
    tagline: 'Recover 20–35% of cold estimates with a 3-touch sequence over 10 days.',
    description: 'Most HVAC owners follow up on estimates once, don\'t hear back, and write it off. The data says 80% of sales require 5+ follow-up attempts. This 3-touch sequence runs automatically over 10 days — Day 2 check-in, Day 5 soft nudge, Day 10 final close. You set it up once and it works on every estimate you send.',
    impact: '20–35% of cold estimates recovered',
    impactDetail: 'average recovery rate using a 3-touch follow-up sequence vs. single-touch or no follow-up',
    timeToSetup: '25 minutes',
    tools: [
      { name: 'Zapier (free tier)', free: true, link: 'https://zapier.com' },
      { name: 'Twilio SMS or Gmail', free: false, link: 'https://twilio.com' },
      { name: 'Your estimating software or Google Sheets', free: true, link: 'https://sheets.google.com' },
    ],
    prereqs: [
      'Zapier account',
      'Twilio or Gmail connected',
      'A way to track when estimates are sent (your CRM, or a simple Google Sheet with Date Sent + Customer Phone/Email)',
    ],
    steps: [
      {
        title: 'Set up your estimate trigger',
        detail: 'Option A: Use your CRM\'s "New Estimate Sent" trigger in Zapier. Option B: Keep a Google Sheet with columns: Customer Name | Phone | Email | Estimate Date | Estimate Amount. Use "New Row in Spreadsheet" as your trigger — add a row every time you send an estimate.',
        tip: 'The Google Sheet option is the easiest to start. You can migrate to a CRM integration later.',
      },
      {
        title: 'Send Touch 1 — Day 2 check-in',
        detail: 'Add a Delay → 2 days. Then an SMS or email action with the Day 2 message below. This is a soft check-in, not a hard sell.',
        code: `Hi [First Name], just wanted to make sure you received the estimate I sent for your [Job Type]. Happy to answer any questions or walk you through the scope. What works best for you?`,
        codeLabel: 'Touch 1 — Day 2 (SMS)',
      },
      {
        title: 'Send Touch 2 — Day 5 nudge',
        detail: 'Add another Delay → 3 more days (total 5 days from estimate). The Day 5 message introduces a soft time element — not fake urgency, just a real scheduling constraint.',
        code: `Hey [First Name], following up on the estimate for [Job Type]. We have a few openings next week that I could hold for you if you\'re ready to move forward. Otherwise no pressure at all — just let me know either way.`,
        codeLabel: 'Touch 2 — Day 5 (SMS)',
      },
      {
        title: 'Send Touch 3 — Day 10 final close',
        detail: 'Delay 5 more days (total 10 days). The Day 10 message uses permission to say no — counterintuitively, this drives more responses than a hard push.',
        code: `Hi [First Name], last check-in on the estimate from [Date]. If the timing isn\'t right or you went with someone else, totally understand — just reply "no thanks" and I\'ll close it out. If you still need the work done, I\'m here whenever you\'re ready.`,
        codeLabel: 'Touch 3 — Day 10 (SMS)',
      },
      {
        title: 'Test and activate',
        detail: 'Add a test row to your sheet with your own phone number. Verify all 3 messages arrive at the right delays. Turn the Zap on.',
        tip: 'For testing, temporarily set the delays to 1 minute, 2 minutes, and 3 minutes. Then switch back to 2 days, 5 days, 10 days before turning on for real.',
      },
    ],
    messages: [
      { label: 'Touch 1 — Day 2 check-in', text: `Hi [First Name], just wanted to make sure you received the estimate I sent for your [Job Type]. Happy to answer any questions or walk you through the scope. What works best for you?` },
      { label: 'Touch 2 — Day 5 nudge', text: `Hey [First Name], following up on the estimate for [Job Type]. We have a few openings next week that I could hold for you if you're ready to move forward. Otherwise no pressure at all — just let me know either way.` },
      { label: 'Touch 3 — Day 10 final close', text: `Hi [First Name], last check-in on the estimate from [Date]. If the timing isn't right or you went with someone else, totally understand — just reply "no thanks" and I'll close it out. If you still need the work done, I'm here whenever you're ready.` },
    ],
    faqs: [
      { q: 'What if someone books between follow-ups?', a: 'Add a filter step in Zapier that checks a "Booked" column in your sheet. If the value is "Yes", stop the sequence. Update the sheet when someone books.' },
      { q: 'Should I use SMS or email for these?', a: 'SMS for Touch 1 and 3 (higher open rates for time-sensitive messages). Email for Touch 2 (can include more detail about the estimate). A mix works well.' },
      { q: 'What\'s the right estimate amount to follow up on?', a: 'Follow up on everything over $200. Below that, the conversion math still works but the manual effort of maintaining the sheet isn\'t worth it unless you automate it fully.' },
    ],
    proTip: 'Add a fourth column to your sheet: "Reason Lost". When an estimate doesn\'t close, note why (price, timing, went with competitor). After 20 estimates, patterns will emerge that tell you exactly where your pricing or pitch needs work.',
  },

  // ─── 5. SEASONAL CAMPAIGN ─────────────────────────────────────────────────
  {
    id: 'seasonal-campaign',
    blueprintFile: '/blueprints/seasonal-campaign.json',
    zapierApps: ['google-sheets','twilio','delay'],
    title: 'Seasonal Maintenance Campaign',
    category: 'Revenue',
    icon: '❄️🔥',
    tier: 'starter',
    tagline: 'Fill your slow season with maintenance calls from customers who already trust you.',
    description: 'Your past customer list is your highest-value marketing asset — and most HVAC businesses never use it. Two seasonal campaigns per year (spring AC tune-up in March, fall heat check in September) reliably generate 15–40 booked maintenance calls per send, at zero acquisition cost.',
    impact: '$2,250–$12,000 per campaign send',
    impactDetail: 'based on 15–40 maintenance bookings at $150–$300 per tune-up, sent to a list of 200–500 past customers',
    timeToSetup: '30 minutes',
    tools: [
      { name: 'Google Sheets (customer list — free)', free: true, link: 'https://sheets.google.com' },
      { name: 'Zapier (free tier)', free: true, link: 'https://zapier.com' },
      { name: 'Twilio SMS or Gmail', free: false, link: 'https://twilio.com' },
    ],
    prereqs: [
      'A list of past customers with phone numbers (export from your job management software)',
      'Google Sheets to hold the list',
      'Zapier + Twilio or Gmail set up',
    ],
    steps: [
      {
        title: 'Export and clean your past customer list',
        detail: 'Export your job history from your CRM/scheduling tool. Keep: Customer Name, Phone, Email, Last Service Date. Delete duplicates. Remove anyone who\'s called in the last 30 days (they don\'t need a reminder). Save as a Google Sheet.',
        tip: 'Filter to customers serviced in the last 2 years. Older than that and the number may be disconnected or they may have moved.',
      },
      {
        title: 'Add a "Campaign Sent" column',
        detail: 'Add a column called "Spring 2025 Sent" to your sheet. Leave it blank for now. You\'ll mark it "Yes" after each customer is messaged so you don\'t accidentally send duplicates.',
      },
      {
        title: 'Set up the Zapier trigger',
        detail: 'Trigger: "New or Updated Row in Spreadsheet" in Zapier. Set a filter: only proceed if "Spring 2025 Sent" is blank. This prevents re-sending to people already in the campaign.',
      },
      {
        title: 'Add a delay between messages (rate limiting)',
        detail: 'Add a "Delay by Zapier" → 2 minutes between each message. This prevents all 200 SMS messages from firing simultaneously, which can trigger carrier spam filters. It also staggers incoming replies so you\'re not overwhelmed.',
        tip: 'At 2 minutes per message, a list of 200 customers will take about 7 hours to complete. Start it in the evening so it runs overnight.',
      },
      {
        title: 'Send the campaign message',
        detail: 'Add a Twilio SMS (or Gmail) action with the seasonal message. Use the spring or fall version depending on the time of year.',
        code: `Hi [First Name], it's [Your Name] from [Company Name]. Summer's coming fast — is your AC ready? We're booking spring tune-ups now before the rush hits. Past customers get priority scheduling. Want me to grab you a spot? Reply YES and I'll send you our available times.`,
        codeLabel: 'Spring campaign (send in March)',
      },
      {
        title: 'Mark as sent and update your sheet',
        detail: 'After the SMS action, add a "Update Spreadsheet Row" action in Zapier. Set "Spring 2025 Sent" to "Yes". This marks each customer as contacted so you don\'t re-send.',
      },
      {
        title: 'Launch the campaign',
        detail: 'When you\'re ready to send (early March for spring, early September for fall), turn the Zap on. It will work through your list at 2 minutes per customer. When done, turn the Zap off.',
        tip: 'Set a calendar reminder on February 15 and August 15 every year to prepare the list and launch the campaign.',
      },
    ],
    messages: [
      {
        label: 'Spring AC tune-up (send first 2 weeks of March)',
        text: `Hi [First Name], it's [Your Name] from [Company Name]. Summer's coming fast — is your AC ready? We're booking spring tune-ups now before the rush hits. Past customers get priority scheduling. Want me to grab you a spot? Reply YES and I'll send you our available times.`,
      },
      {
        label: 'Fall heat check (send first 2 weeks of September)',
        text: `Hi [First Name], [Your Name] here from [Company Name]. Cold weather's on the way — is your heating system ready? We're running fall tune-ups now before the first freeze. Spots fill up fast. Want me to lock one in for you? Reply YES or call [Phone] to get scheduled.`,
      },
      {
        label: 'Follow-up for YES replies',
        text: `Great! Here are our available slots this week: [Day] at [Time], [Day] at [Time], [Day] at [Time]. Which works best for you? I'll get you on the schedule.`,
      },
    ],
    faqs: [
      { q: 'Is mass SMS legal?', a: 'Yes, as long as you have prior business relationships with these customers (they hired you before). This qualifies as transactional communication under TCPA. For best practice, include "Reply STOP to opt out" in your messages.' },
      { q: 'What if I get more replies than I can handle?', a: 'That\'s a good problem. Set up a simple triage: VA or office staff handles YES replies and books appointments. If you\'re solo, limit the campaign to your top 50 past customers first, then expand.' },
      { q: 'How often should I run this?', a: 'Twice a year maximum — spring and fall. More frequent than that and it starts to feel like spam. Keep it seasonal and tied to a real reason (tune-up time) and response rates stay high.' },
    ],
    proTip: 'Segment your list by system age. Customers with systems 8+ years old get a different message: "Your system is getting older — a tune-up now could prevent a breakdown in peak season." This increases urgency and average ticket size.',
  },

  // ─── 6. INVOICE NUDGE (PRO) ───────────────────────────────────────────────
  {
    id: 'invoice-nudge',
    blueprintFile: '/blueprints/invoice-nudge.json',
    zapierApps: ['webhook','gmail','delay'],
    title: 'Invoice Follow-Up Nudge',
    category: 'Operations',
    icon: '💵',
    tier: 'pro',
    tagline: 'Cut average payment time by 40% without a single awkward phone call.',
    description: 'Chasing unpaid invoices is one of the most uncomfortable parts of running a service business. This automation sends a friendly nudge on Day 3 and Day 7 after an invoice is sent — getting paid faster without you having to make an awkward call. Most invoices get paid after the first nudge.',
    impact: '40% faster average payment',
    impactDetail: 'average improvement in days-to-pay for HVAC businesses using automated invoice follow-up vs. manual',
    timeToSetup: '20 minutes',
    tools: [
      { name: 'Zapier', free: true, link: 'https://zapier.com' },
      { name: 'QuickBooks, ServiceTitan, or your invoicing tool', free: false, link: 'https://quickbooks.intuit.com' },
      { name: 'Gmail or Twilio', free: false, link: 'https://twilio.com' },
    ],
    prereqs: [
      'Your invoicing tool connected to Zapier (QuickBooks, ServiceTitan, Jobber, etc.)',
      'Gmail or Twilio for sending the nudges',
    ],
    steps: [
      {
        title: 'Set trigger: "Invoice Sent" from your invoicing tool',
        detail: 'Most invoicing tools (QuickBooks, Jobber, ServiceTitan) have a "New Invoice" or "Invoice Sent" trigger in Zapier. Connect it and test with a real invoice to confirm the customer email/phone and invoice amount are captured.',
      },
      {
        title: 'Day 3 nudge — friendly reminder',
        detail: 'Delay 3 days → Gmail or SMS action with the Day 3 message. Keep it friendly — most late payments are oversight, not avoidance.',
        code: `Hi [First Name], this is [Your Name] from [Company Name]. Just a quick heads-up that invoice #[Invoice Number] for $[Amount] is due. You can pay online at [Payment Link] or call us at [Phone]. Thanks!`,
        codeLabel: 'Day 3 nudge (email or SMS)',
      },
      {
        title: 'Day 7 nudge — firmer reminder',
        detail: 'Delay 4 more days (total 7) → send the Day 7 message. This one is slightly more direct but still professional.',
        code: `Hi [First Name], following up on invoice #[Invoice Number] for $[Amount] from [Company Name] — it\'s now 7 days past due. Please arrange payment at your earliest convenience at [Payment Link] or call [Phone]. Thank you.`,
        codeLabel: 'Day 7 nudge (email)',
      },
      {
        title: 'Filter: stop if invoice is already paid',
        detail: 'Add a Filter step before each nudge: check if the invoice status is "Paid" in your tool. If yes, skip the message. This prevents sending payment reminders to people who already paid.',
        tip: 'If your tool doesn\'t support this filter, maintain a "Paid" column in a Google Sheet and check that instead.',
      },
    ],
    messages: [
      { label: 'Day 3 reminder', text: `Hi [First Name], this is [Your Name] from [Company Name]. Just a quick heads-up that invoice #[Invoice Number] for $[Amount] is due. You can pay online at [Payment Link] or call us at [Phone]. Thanks!` },
      { label: 'Day 7 past due', text: `Hi [First Name], following up on invoice #[Invoice Number] for $[Amount] from [Company Name] — it's now 7 days past due. Please arrange payment at your earliest convenience at [Payment Link] or call [Phone]. Thank you.` },
      { label: 'Day 14 final notice', text: `Hi [First Name], this is a final notice regarding invoice #[Invoice Number] for $[Amount]. This invoice is now 14 days overdue. Please contact us at [Phone] to arrange payment or discuss payment options. Thank you.` },
    ],
    faqs: [
      { q: 'What if I use a payment link?', a: 'Include it in every nudge message. Stripe, Square, and most invoicing tools generate shareable payment links. Removing friction from the payment process is the single biggest driver of faster collection.' },
      { q: 'What if a customer disputes the invoice?', a: 'The automated message will still send — but most customers will call or reply to dispute. That\'s actually a good outcome; it opens a conversation. You can then handle it manually.' },
    ],
    proTip: 'Add a payment link to your original invoice email as well. The sequence works best when paying is easy from the first touch.',
  },

  // ─── 7. MISSED CALL TEXT-BACK (PRO) ──────────────────────────────────────
  {
    id: 'missed-call',
    blueprintFile: '/blueprints/missed-call.json',
    zapierApps: ['twilio'],
    title: 'Missed Call Text-Back',
    category: 'Lead Generation',
    icon: '📞',
    tier: 'pro',
    tagline: 'When you miss a call, a text goes back in under 2 minutes — before they call your competitor.',
    description: 'A missed call from a potential customer is a lead about to go to your competitor. This template sends an automatic text within 2 minutes of any missed call — keeping the conversation alive and giving you time to call back when you\'re free. Studies show 60–80% of missed callers will book with whoever texts back first.',
    impact: '60–80% of missed calls recovered',
    impactDetail: 'percentage of missed callers who engage when they receive a text-back within 2 minutes',
    timeToSetup: '20 minutes',
    tools: [
      { name: 'Twilio (for call tracking + SMS)', free: false, link: 'https://twilio.com' },
      { name: 'Zapier', free: true, link: 'https://zapier.com' },
      { name: 'Google Voice (free alternative)', free: true, link: 'https://voice.google.com' },
    ],
    prereqs: [
      'A Twilio number forwarding to your main business number (or Google Voice)',
      'Zapier connected to Twilio',
    ],
    steps: [
      {
        title: 'Set up call forwarding through Twilio',
        detail: 'Buy a Twilio number and set it to forward all calls to your existing business number. Put this Twilio number on your website and Google Business profile instead of your direct number. When a call is missed, Twilio logs it and Zapier can act on it.',
        tip: 'This doesn\'t change anything about how calls reach you — they still ring your existing phone. You\'re just routing them through Twilio first to get the logging capability.',
      },
      {
        title: 'Create a Zap triggered by "New Missed Call" in Twilio',
        detail: 'Zapier has a native Twilio "New Call" trigger. Add a filter: only proceed if call status is "no-answer" or "busy". This ensures you only text back callers who didn\'t reach you.',
      },
      {
        title: 'Add a 1-minute delay',
        detail: 'Add Delay → 1 minute. This prevents the text from firing before the voicemail has even finished playing.',
      },
      {
        title: 'Send the text-back',
        detail: 'Twilio SMS action → send to the caller\'s number with the missed call text-back message.',
        code: `Hi, this is [Company Name]. We just missed your call and wanted to make sure we got back to you right away. What can we help you with today? We'll call you back within 15 minutes.`,
        codeLabel: 'Missed call text-back',
      },
    ],
    messages: [
      { label: 'Instant text-back', text: `Hi, this is [Company Name]. We just missed your call and wanted to make sure we got back to you right away. What can we help you with today? We'll call you back within 15 minutes.` },
      { label: 'After-hours version', text: `Hi, this is [Company Name]. We missed your call — our office is currently closed but we'll be back at [Time] tomorrow. For HVAC emergencies, call [Emergency Number]. Otherwise, we'll reach out first thing in the morning!` },
    ],
    faqs: [
      { q: 'What if I don\'t want to use Twilio?', a: 'Google Voice also logs missed calls and has a basic Zapier integration. It\'s free but more limited.' },
      { q: 'What about after-hours calls?', a: 'Add a time filter in Zapier: if the call came in between 8pm–7am, use the after-hours message. During business hours, use the standard text-back.' },
    ],
    proTip: 'Add a second action: log the missed call to a Google Sheet with timestamp, caller number, and "Follow-up Done" column. Review this sheet weekly — patterns in when you\'re missing calls can tell you when you need more coverage.',
  },

  // ─── 8. ANNUAL MAINTENANCE (PRO) ─────────────────────────────────────────
  {
    id: 'maintenance-reminder',
    blueprintFile: '/blueprints/maintenance-reminder.json',
    zapierApps: ['google-sheets','twilio'],
    title: 'Annual Maintenance Reminder',
    category: 'Revenue',
    icon: '🔧',
    tier: 'pro',
    tagline: 'Automatically remind each customer exactly 12 months after their last service.',
    description: 'The seasonal campaign sends to everyone at once. This template is different — it sends each customer a personalized maintenance reminder exactly 12 months after their last service call. It\'s more targeted, more personal, and converts at a higher rate. This is the foundation of a recurring revenue model for your HVAC business.',
    impact: '30–50% repeat booking rate',
    impactDetail: 'percentage of past customers who rebook when reminded at the 12-month mark with a personalized message',
    timeToSetup: '25 minutes',
    tools: [
      { name: 'Google Sheets (service history log)', free: true, link: 'https://sheets.google.com' },
      { name: 'Zapier', free: true, link: 'https://zapier.com' },
      { name: 'Gmail or Twilio', free: false, link: 'https://twilio.com' },
    ],
    prereqs: [
      'A Google Sheet logging customer service dates (Name, Phone, Email, Last Service Date)',
      'Zapier + Twilio or Gmail',
    ],
    steps: [
      {
        title: 'Set up your service history sheet',
        detail: 'Create a Google Sheet with columns: Customer Name | Phone | Email | Last Service Date | System Type | Reminder Sent. Export your past job history and populate this sheet. Going forward, add a row after every completed job.',
        tip: 'If you use ServiceTitan or Housecall Pro, you can automate this with a Zapier "Job Completed → Add Row" Zap so the sheet updates itself.',
      },
      {
        title: 'Set up the date-based trigger',
        detail: 'In Zapier, use "Schedule by Zapier" to trigger daily. Add a "Lookup Spreadsheet Row" action to find rows where Last Service Date = today\'s date exactly 1 year ago. This finds customers due for their annual reminder today.',
        tip: 'Zapier\'s date filtering can be tricky. Use the formula: IF(DATEDIF(Last Service Date, TODAY(), "D") = 365, "Send", "") in a helper column called "Due Today". Then trigger on rows where Due Today = "Send".',
      },
      {
        title: 'Send the annual reminder',
        detail: 'Add a Twilio SMS or Gmail action with the personalized reminder message.',
        code: `Hi [First Name], it's [Your Name] from [Company Name]. It's been about a year since we last serviced your [System Type] — just wanted to check in and see if you're due for maintenance before the season hits. Want me to get a time on the calendar? Reply YES and I'll grab a slot for you.`,
        codeLabel: 'Annual maintenance reminder',
        tip: 'Including the system type ("your Carrier heat pump" vs "your HVAC system") increases response rate by making the message feel like it came from someone who knows them.',
      },
      {
        title: 'Mark reminder sent',
        detail: 'After sending, update the "Reminder Sent" column to today\'s date. This prevents re-sending the reminder if the daily Zap runs again tomorrow.',
      },
    ],
    messages: [
      { label: 'Annual maintenance reminder', text: `Hi [First Name], it's [Your Name] from [Company Name]. It's been about a year since we last serviced your [System Type] — just wanted to check in and see if you're due for maintenance before the season hits. Want me to get a time on the calendar? Reply YES and I'll grab a slot for you.` },
      { label: 'For systems 8+ years old', text: `Hi [First Name], it's been a year since [Company Name] serviced your [System Type]. Systems over [System Age] years old benefit from more frequent check-ups, especially going into [Season]. Want to get ahead of any potential issues? Reply YES and I'll find you a slot this week.` },
    ],
    faqs: [
      { q: 'What if a customer booked service within the last 12 months on their own?', a: 'Add a check: if Last Service Date is more recent than the original date in the sheet, skip the reminder. You can add a "Most Recent Service" column that updates automatically via a "Job Completed" Zap.' },
      { q: 'How is this different from the seasonal campaign?', a: 'The seasonal campaign blasts everyone at once in March and September. This sends each customer their reminder on their personal 12-month anniversary. It feels more personal and converts better — but it requires a more detailed service history log.' },
    ],
    proTip: 'Build a simple membership pitch into the follow-up: "We also offer our maintenance plan — $149/year covers two tune-ups and gives you priority emergency service. Want me to add that when I schedule your appointment?" This converts one-time customers into recurring revenue.',
  },
];

export function getTemplate(id: string): Template | undefined {
  return templates.find(t => t.id === id);
}

export function getAllTemplateIds(): string[] {
  return templates.map(t => t.id);
}
