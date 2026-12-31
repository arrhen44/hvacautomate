import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { PRICES, addCustomer, addSub, db, reset, signWebhook, startServer } from './helpers.mjs';

let server, base;
before(async () => ({ server, base } = await startServer()));
after(() => server.close());
beforeEach(reset);

const post = (path, body = {}) =>
  fetch(base + path, { method: 'POST', body: new URLSearchParams(body), redirect: 'manual' });
const where = res => res.headers.get('location');
const cookie = res => res.headers.get('set-cookie')?.split(';')[0];
const me = session => fetch(`${base}/api/me`, { headers: { cookie: session } });
const webhook = (type, object) => {
  const payload = JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object } });
  return fetch(`${base}/api/webhook`, { method: 'POST', body: payload, headers: { 'stripe-signature': signWebhook(payload) } });
};
const checkout = (customer, sub, email = customer.email) =>
  webhook('checkout.session.completed', { customer: customer.id, subscription: sub.id, customer_details: { email, name: 'Dana Lee' } });
const open = link => fetch(base + link.slice('https://hvacautomate.com'.length), { redirect: 'manual' });
const linkIn = email => email.html.match(/https:\/\/hvacautomate\.com\/api\/auth\/session\?token=[^"]+/)[0];

const MIKE = { first_name: 'Mike', business_name: 'Mike HVAC', email: 'Mike@Example.com', password: 'password1' };

test('signup, session, logout and login', async () => {
  const signup = await post('/api/auth/signup', MIKE);
  assert.equal(where(signup), '/dashboard');
  assert.deepEqual(db.emails.map(e => e.to), ['mike@example.com', 'arrhen44@gmail.com']);
  const user = await (await me(cookie(signup))).json();
  assert.equal(user.tier, 'starter');
  assert.equal(user.trial, true);

  assert.match(where(await post('/api/auth/signup', MIKE)), /already_exists/);
  assert.match((await post('/api/auth/logout')).headers.get('set-cookie'), /Max-Age=0/);
  assert.match(where(await post('/api/auth/login', { ...MIKE, password: 'nope' })), /wrong_password/);
  assert.equal(where(await post('/api/auth/login', MIKE)), '/dashboard');
  assert.match(where(await post('/api/auth/login', { email: 'x@y.com', password: 'a' })), /not_found/);
  assert.match(where(await post('/api/auth/login')), /missing/);
});

test('signup still works when email is down', async () => {
  db.resendDown = true;
  assert.equal(where(await post('/api/auth/signup', MIKE)), '/dashboard');
});

test('buyer opens the emailed link and gets their plan', async () => {
  const customer = addCustomer({ email: 'Dana@Example.com' });
  assert.equal((await checkout(customer, addSub(customer, PRICES.pro))).status, 200);
  assert.equal(db.emails[0].to, 'dana@example.com');
  const opened = await open(linkIn(db.emails[0]));
  assert.equal(where(opened), '/dashboard');
  assert.equal((await (await me(cookie(opened))).json()).tier, 'pro');

  // and can get back in later without a password
  assert.match(where(await post('/api/auth/login', { email: 'dana@example.com', password: 'x' })), /no_password/);
  assert.equal(where(await post('/api/login', { email: 'dana@example.com' })), '/login?sent=1');
  assert.equal(where(await open(linkIn(db.emails.at(-1)))), '/dashboard');
});

test('trial user who upgrades keeps access after the trial ends', async () => {
  const session = cookie(await post('/api/auth/signup', MIKE));
  db.customers[0].metadata.trial_end = '1';
  const expired = await me(session);
  assert.equal(expired.status, 403);
  assert.equal((await expired.json()).error, 'trial_expired');

  addSub(addCustomer({ email: 'mike@example.com' }), PRICES.pro); // checkout makes a second customer
  const user = await (await me(session)).json();
  assert.equal(user.tier, 'pro');
  assert.equal(user.trial, false);
  assert.equal(where(await post('/api/auth/login', MIKE)), '/dashboard');
});

test('cancelled subscription loses access', async () => {
  const customer = addCustomer({ email: 'dana@example.com' });
  const sub = addSub(customer, PRICES.starter);
  await checkout(customer, sub);
  const session = cookie(await open(linkIn(db.emails[0])));
  sub.status = 'canceled';
  await webhook('customer.subscription.deleted', sub);
  assert.match(db.emails.at(-1).subject, /has ended/);
  assert.equal((await me(session)).status, 403);
});

test('other products on the Stripe account are ignored', async () => {
  const customer = addCustomer({ email: 'other@example.com', name: 'Other Buyer' });
  const sub = addSub(customer, PRICES.other);
  assert.equal((await checkout(customer, sub)).status, 200);
  assert.equal((await webhook('customer.subscription.deleted', sub)).status, 200);
  assert.equal(db.emails.length, 0);
  assert.match(where(await post('/api/login', { email: 'other@example.com' })), /no_subscription/);

  await post('/api/auth/signup', { ...MIKE, email: 'other@example.com' });
  assert.equal(customer.name, 'Other Buyer');
});

test('nobody can claim a paying customer by signing up with their email', async () => {
  addSub(addCustomer({ email: 'mike@example.com' }), PRICES.pro);
  const res = await post('/api/auth/signup', MIKE);
  assert.match(where(res), /no_password/);
  assert.equal(cookie(res), undefined);
});

test('webhook asks Stripe to retry when onboarding fails, and rejects bad signatures', async () => {
  const customer = addCustomer({ email: 'dana@example.com' });
  db.resendDown = true;
  assert.equal((await checkout(customer, addSub(customer, PRICES.pro))).status, 500);
  const bad = await fetch(`${base}/api/webhook`, { method: 'POST', body: '{}', headers: { 'stripe-signature': 'x' } });
  assert.equal(bad.status, 400);
});

test('contact form confirms, escapes input, and reports failure', async () => {
  const form = { first_name: '<b>Mike</b>', email: 'mike@example.com', source: 'demo', elapsed: '20000' };
  assert.equal(where(await post('/api/agency-contact', form)), '/thank-you?contact=1');
  assert.match(db.emails[0].subject, /Demo request/);
  assert.ok(db.emails.every(e => !e.html.includes('<b>Mike</b>')));
  db.resendDown = true;
  assert.equal(where(await post('/api/agency-contact', form)), '/thank-you?error=1');
});

test('sessions: none, invalid, bad link, Stripe outage', async () => {
  assert.equal((await me('')).status, 401);
  assert.equal((await me('ha_session=junk')).status, 401);
  assert.match(where(await fetch(`${base}/api/auth/session?token=junk`, { redirect: 'manual' })), /bad_link/);
  const session = cookie(await post('/api/auth/signup', MIKE));
  db.stripeDown = true;
  assert.equal((await me(session)).status, 200);
});

test('checkout sells the $199 plan on the same account, once', async () => {
  const start = session => fetch(`${base}/api/checkout`, { headers: { cookie: session }, redirect: 'manual' });

  assert.equal(where(await start('')), 'https://checkout.stripe.com/test');
  assert.equal(db.checkouts[0].line_items[0].price, PRICES.pro);
  assert.equal(db.checkouts[0].customer, undefined);
  assert.equal(db.checkouts[0].branding_settings.display_name, 'HVACAutomate');
  assert.equal(where(await start('ha_session=junk')), 'https://checkout.stripe.com/test');

  // live trial, then expired trial
  const session = cookie(await post('/api/auth/signup', MIKE));
  await start(session);
  assert.equal(db.checkouts.at(-1).customer, db.customers[0].id);
  db.customers[0].metadata.trial_end = '1';
  await start(session);
  assert.equal(db.checkouts.at(-1).customer, db.customers[0].id);

  // paid: no second subscription
  const count = db.checkouts.length;
  addSub(db.customers[0], PRICES.pro);
  assert.equal((await (await me(session)).json()).tier, 'pro');
  assert.equal(where(await start(session)), '/dashboard');
  assert.equal(db.checkouts.length, count);

  db.stripeDown = true;
  assert.match(where(await start('')), /error=server/);
});

test('contact form blocks bots without emailing anyone', async () => {
  const lead = {
    first_name: 'Mike', last_name: 'Thompson', agency_name: 'Thompson Heating', phone: '555-010-0000',
    email: 'mike@example.com', message: 'We miss calls after hours.', source: 'agency', elapsed: '20000',
  };
  const bots = [
    { first_name: 'qxvplkdjwz', last_name: 'mzrtgbnhqk', message: 'zkvqpwmxnrtyhgfdslkjqwzxcvbnmp' },
    { first_name: 'BuyNowGS', last_name: 'BuyNowGS' },
    { website: 'http://spam.example' },
    { elapsed: '400' },
    { elapsed: '' },
  ];
  for (const bot of bots) {
    assert.equal(where(await post('/api/agency-contact', { ...lead, ...bot })), '/thank-you?error=1', JSON.stringify(bot));
  }
  assert.equal(db.emails.length, 0);

  const people = [
    {}, { message: '' }, { message: 'About twelve' }, { message: 'https://thompsonheatingandcooling.com' },
    { first_name: 'Ng', last_name: 'Nguyễn' },
  ];
  for (const person of people) {
    assert.equal(where(await post('/api/agency-contact', { ...lead, ...person })), '/thank-you?contact=1', JSON.stringify(person));
  }
  assert.equal(db.emails.length, people.length * 2);
});
