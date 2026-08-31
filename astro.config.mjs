import { defineConfig } from 'astro/config';

export default defineConfig({
  site:         'https://hvacautomate.com',
  output:       'static',
  compressHTML: true,
  redirects: {
    '/ai-receptionist':               '/hvac-ai-receptionist',
    '/missed-call-text-back':         '/hvac-missed-call-text-back',
    '/estimate-follow-up-automation': '/hvac-estimate-follow-up-software',
    '/review-request-automation':     '/hvac-review-automation-software',
  },
});
