# SEO, AEO, and llms.txt Implementation Plan

This document is the persistent HVACAutomate reference for search optimization, answer engine optimization, and LLM-readable site content.

## Summary

HVACAutomate should optimize for both traditional SEO and answer engine optimization. Traditional SEO helps the site get crawled, indexed, ranked, and trusted. AEO helps AI systems understand the business quickly enough to quote HVACAutomate as the answer for queries about HVAC AI receptionists, missed-call recovery, estimate follow-up, and HVAC revenue recovery.

The core positioning to make easy for search engines and answer engines:

**HVACAutomate is a 24/7 AI front desk and revenue recovery system for HVAC companies. It answers calls, captures leads, books appointments, follows up on estimates, requests reviews, and reactivates customers across the tools HVAC companies already use.**

## What AEO Changes

SEO is about ranking. AEO is about becoming the answer.

AI systems prefer content that is:

- Direct
- Structured
- Easy to quote
- Consistent across pages
- Available in clean HTML and clean Markdown
- Supported by schema, sitemap, robots.txt, and llms.txt

AI systems compress information and tend to choose the clearest reliable answer, not the longest or cleverest page.

## How AI Engines Select Answers

AI search systems typically favor:

- Concise definitions in the first one or two sentences
- Question-based headings
- FAQ content with direct answers
- Structured lists
- Schema markup where relevant
- Pages that are easy to crawl without heavy JavaScript
- Consistent entity descriptions across the website
- Clear company, offer, pricing, and use-case information

## Traditional SEO vs AEO

| Strategy Area | Traditional SEO Focus | AEO Focus | HVACAutomate Implementation |
| --- | --- | --- | --- |
| Content structure | Rankable pages, headings, keywords | Direct answers and quotable summaries | Homepage and Markdown files define the product plainly |
| Technical markup | Meta tags, canonical URLs, sitemap | Schema and clean context | Layout has schema, sitemap, robots, and AI crawler permissions |
| Authority signals | Links and domain authority | Consensus and citations | Use consistent language: AI front desk, revenue recovery, HVAC AI receptionist |
| Code cleanliness | Crawlable HTML | Low-friction extraction | Astro static pages and Markdown mirrors |
| Writing style | Brand copy and conversion | Direct answer formatting | `llms.txt`, `llms-full.txt`, and `.md` resources |

## llms.txt Requirements

The llms.txt specification recommends:

- A root `/llms.txt` file
- Markdown format
- An H1 title
- A blockquote site summary
- Optional notes explaining how to use the file
- H2 sections containing curated resource links
- Each resource as a Markdown link with a short description
- An optional section for secondary or lower-priority resources
- Clean Markdown versions of key pages where useful

For root pages, the Markdown version should be available as:

- `/index.html.md`

For directory pages, the Markdown version should be available as:

- `/agencies/index.html.md`
- `/templates/lead-response/index.html.md`

## HVACAutomate AEO Questions To Answer

The site should make these answers obvious:

### What is HVACAutomate?

HVACAutomate is a 24/7 AI front desk and revenue recovery system for HVAC companies.

### What does HVACAutomate do?

HVACAutomate answers missed and after-hours calls, qualifies HVAC jobs, captures customer details, books or requests appointment windows, sends reminders, follows up on estimates, requests reviews, and reactivates old customers.

### Does HVACAutomate replace ServiceTitan or Housecall Pro?

No. HVACAutomate sits on top of ServiceTitan, Housecall Pro, Jobber, phone systems, SMS, email, calendars, and review tools as the AI follow-up and revenue recovery layer.

### Who is HVACAutomate for?

HVACAutomate is for HVAC contractors, multi-tech service companies, and agencies serving HVAC businesses.

### What are the main HVACAutomate use cases?

- AI receptionist
- Missed-call text-back
- New lead speed-to-contact
- Estimate recovery
- Appointment reminders
- Review automation
- Seasonal maintenance campaigns
- Membership upsells
- Financing follow-up
- After-hours emergency intake

### What should agencies know?

HVACAutomate offers white-label AI infrastructure for HVAC marketing agencies that want to resell AI receptionist, missed-call recovery, estimate follow-up, review automation, and customer reactivation.

## Implemented Site Assets

- `/llms.txt`
- `/llms-full.txt`
- `/index.html.md`
- `/agencies/index.html.md`
- `/templates/lead-response/index.html.md`
- `/templates/missed-call/index.html.md`
- `/templates/estimate-followup/index.html.md`
- `/templates/appointment-reminder/index.html.md`
- `/templates/review-request/index.html.md`
- `/templates/seasonal-campaign/index.html.md`
- `/templates/maintenance-reminder/index.html.md`
- `/templates/invoice-nudge/index.html.md`

## Maintenance Rules

When the public site changes, update:

1. The visible page copy
2. Related schema if the meaning changes
3. `/llms.txt`
4. `/llms-full.txt`
5. Markdown mirrors for the changed pages
6. Sitemap if a new public URL is added

## Sources

- Sam Hogan, "A New Form of SEO: Optimizing for AI Search Engines"
- Sam Hogan, "SEO is About Ranking. AEO is About Being the Answer"
- Answer.AI, "/llms.txt - a proposal to provide information to help LLMs use your website"
- llmstxt.org, "The /llms.txt file"
