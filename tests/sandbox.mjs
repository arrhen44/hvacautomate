// Buys, upgrades, gets declined and cancels in a Stripe sandbox with test cards,
// in a real browser. Emails are captured, not sent. Needs a build in dist/.
// Run: npm run test:sandbox
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { db, sandbox, signWebhook, startServer } from './helpers.mjs';

const { chromium } = createRequire('/')('playwright');
const { stripe, asLive } = sandbox;
const { server, base } = await startServer();
const browser = await chromium.launch();
const run = Date.now();
const shots = process.env.SHOTS_DIR;
const step = text => console.log(`ok - ${text}`);

async function newVisitor() {
  const context = await browser.newContext({ locale: 'en-US' });
  // Stripe sends buyers back to the real site: keep them on this copy
  await context.route('https://hvacautomate.com/**', route =>
    route.fulfill({ status: 302, headers: { location: route.request().url().replace('https://hvacautomate.com', base) } }));
  return context.newPage();
}

async function pay(page, card, email) {
  await page.waitForURL('https://checkout.stripe.com/**');
  await page.locator('button[type=submit]').first().waitFor();
  if (shots) await page.screenshot({ path: `${shots}/checkout.png` });
  if (email) await page.locator('#email').fill(email);
  const cardOption = page.locator('[data-testid="card-accordion-item-button"]');
  if (await cardOption.count()) await cardOption.click({ force: true });
  await page.locator('#cardNumber').fill(card);
  await page.locator('#cardExpiry').fill('12 / 40');
  await page.locator('#cardCvc').fill('123');
  await page.locator('#billingName').fill('Dana Tester');
  const zip = page.locator('#billingPostalCode');
  if (await zip.count()) await zip.fill('45202');
  const save = page.locator('#enableStripePass');
  if (await save.count() && await save.isChecked()) await save.uncheck({ force: true });
  await page.locator('[data-testid="hosted-payment-submit-button"]').click();
}

// Stripe cannot reach this machine, so pass its real event on with a valid signature
async function deliver(type, matches) {
  for (let i = 0; i < 20; i++) {
    const { data } = await stripe.events.list({ type, limit: 20 });
    const event = data.find(e => matches(e.data.object));
    if (event) {
      assert.equal(event.livemode, false);
      if (type.startsWith('customer.subscription')) asLive(event.data.object);
      const payload = JSON.stringify(event);
      const res = await fetch(`${base}/api/webhook`, { method: 'POST', body: payload, headers: { 'stripe-signature': signWebhook(payload) } });
      assert.equal(res.status, 200);
      return event.data.object;
    }
    await new Promise(r => setTimeout(r, 1000));
  }
  throw new Error(`no ${type} event`);
}

const dashboard = async (page, open) => {
  await page.locator('#dash-content').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#dash-count').textContent(), String(open));
};

try {
  // 1. New buyer: declined card, then a good one
  const buyer = `buyer-${run}@example.com`;
  let page = await newVisitor();
  await page.goto(`${base}/api/checkout`);
  await pay(page, '4000000000000002', buyer);
  await page.getByText(/declined/i).first().waitFor();
  assert.equal(db.emails.length, 0);
  step('declined card is refused and nothing is sent');

  await page.locator('#cardNumber').fill('4242424242424242');
  await page.locator('[data-testid="hosted-payment-submit-button"]').click();
  await page.waitForURL('**/thank-you');
  step('test card pays and returns to the thank-you page');

  const paid = await deliver('checkout.session.completed', s => s.customer_details?.email === buyer);
  assert.equal(paid.amount_total, 19900);
  const welcome = db.emails.find(e => e.to === buyer);
  assert.match(welcome.html, /Follow-Up Autopilot/);
  step('$199 charged in the sandbox and welcome email created');

  await page.goto(welcome.html.match(/https:\/\/hvacautomate\.com\/api\/auth\/session\?token=[^"]+/)[0]);
  await dashboard(page, 8);
  step('emailed link opens the dashboard with all 8 templates');

  await page.goto(`${base}/api/checkout`);
  await page.waitForURL('**/dashboard');
  step('paying customer cannot buy twice');

  // 2. Trial user upgrades on the same account
  const trialUser = `trial-${run}@example.com`;
  page = await newVisitor();
  await page.goto(`${base}/trial`);
  for (const [name, value] of Object.entries({ first_name: 'Terry', email: trialUser, password: 'sandbox-pass-1' })) {
    await page.locator(`[name=${name}]`).fill(value);
  }
  for (const name of ['last_name', 'business_name', 'phone']) {
    const input = page.locator(`[name=${name}]`);
    if (await input.count()) await input.fill(name === 'phone' ? '5135550100' : 'Test');
  }
  await page.locator('form[action="/api/auth/signup"] button[type=submit]').click();
  await dashboard(page, 5);
  await page.goto(`${base}/api/checkout`);
  await pay(page, '4242424242424242');
  await page.waitForURL('**/thank-you');
  await page.goto(`${base}/dashboard`);
  await dashboard(page, 8);
  assert.equal((await stripe.customers.list({ email: trialUser })).data.length, 1);
  step('trial user upgrades from 5 to 8 templates on the same account');

  // 3. Cancel
  const [customer] = (await stripe.customers.list({ email: trialUser })).data;
  const [sub] = (await stripe.subscriptions.list({ customer: customer.id })).data;
  await stripe.subscriptions.cancel(sub.id);
  await stripe.customers.update(customer.id, { metadata: { trial_end: '1' } });
  await deliver('customer.subscription.deleted', s => s.id === sub.id);
  assert.match(db.emails.at(-1).subject, /has ended/);
  await page.goto(`${base}/dashboard`);
  await page.waitForURL('**/login?error=trial_expired');
  step('cancelling ends access and sends the notice');
} catch (err) {
  if (shots) for (const [i, p] of browser.contexts().flatMap(c => c.pages()).entries()) await p.screenshot({ path: `${shots}/failed-${i}.png` });
  throw err;
} finally {
  await browser.close();
  server.close();
  for (const email of [`buyer-${run}@example.com`, `trial-${run}@example.com`]) {
    for (const c of (await stripe.customers.list({ email })).data) await stripe.customers.del(c.id); // also cancels
  }
}
