// In-memory Stripe and Resend, plus a server that behaves like Vercel:
// static files from dist/ and functions from api/.
import http from 'node:http';
import { mock } from 'node:test';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import RealStripe from 'stripe';

// STRIPE_SANDBOX=1 uses a real Stripe sandbox instead (tests/sandbox.mjs)
const useSandbox = process.env.STRIPE_SANDBOX === '1';
if (!useSandbox) process.env.STRIPE_SECRET_KEY = 'sk_test_fake';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_fake';
process.env.RESEND_API_KEY = 're_fake';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret';

export const PRICES = {
  starter: 'price_1TXYAyEGdlEwtdrzU6J5fbvV',
  pro: 'price_1TXYAyEGdlEwtdrz1iD4T1pW',
  other: 'price_another_product',
};

export const db = { customers: [], subs: [], emails: [], checkouts: [], resendDown: false, stripeDown: false };
export function reset() {
  Object.assign(db, { customers: [], subs: [], emails: [], checkouts: [], resendDown: false, stripeDown: false });
}
let nextId = 1;
export function addCustomer(fields) {
  const c = { id: `cus_${nextId++}`, metadata: {}, ...fields };
  db.customers.unshift(c); // Stripe lists newest first
  return c;
}
export function addSub(customer, price, status = 'active') {
  const s = { id: `sub_${nextId++}`, customer: customer.id, status, items: { data: [{ price: { id: price } }] } };
  db.subs.push(s);
  return s;
}

const real = new RealStripe('sk_test_fake');
export const signWebhook = payload =>
  real.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET });

const up = fn => async (...args) => {
  if (db.stripeDown) throw new Error('stripe down');
  return fn(...args);
};
class FakeStripe {
  webhooks = real.webhooks;
  customers = {
    list: up(({ email, limit }) => ({ data: db.customers.filter(c => c.email === email).slice(0, limit) })),
    retrieve: up(id => db.customers.find(c => c.id === id)),
    create: up(fields => addCustomer(fields)),
    update: up((id, { metadata, ...rest }) => {
      const c = db.customers.find(x => x.id === id);
      Object.assign(c, rest);
      Object.assign(c.metadata, metadata);
      return c;
    }),
  };
  checkout = {
    sessions: {
      create: up(params => {
        db.checkouts.push(params);
        return { url: 'https://checkout.stripe.com/test' };
      }),
    },
  };
  subscriptions = {
    list: up(({ customer }) => ({ data: db.subs.filter(s => s.customer === customer) })),
    retrieve: up(id => db.subs.find(s => s.id === id)),
  };
}
export const sandbox = useSandbox ? await (await import('./sandbox-stripe.mjs')).sandboxStripe() : null;
mock.module('stripe', { defaultExport: sandbox ? function () { return sandbox.stripe; } : FakeStripe });

const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (!String(url).startsWith('https://api.resend.com')) return realFetch(url, init);
  if (db.resendDown) {
    return new Response(JSON.stringify({ name: 'validation_error', message: 'down' }), { status: 422 });
  }
  db.emails.push(JSON.parse(init.body));
  return new Response(JSON.stringify({ id: 'email_1' }), { status: 200 });
};

const root = new URL('..', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

export async function startServer() {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      res.status = code => { res.statusCode = code; return res; };
      res.json = body => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); return res; };
      res.redirect = (code, to) => { res.writeHead(code, { Location: to }); res.end(); return res; };
      req.query = Object.fromEntries(url.searchParams);
      const module = await import(join(root, `${url.pathname}.js`));
      if (!module.config) {
        let raw = '';
        for await (const chunk of req) raw += chunk;
        if (raw) req.body = Object.fromEntries(new URLSearchParams(raw));
      }
      return module.default(req, res);
    }
    let file = join(root, 'dist', url.pathname);
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) { res.statusCode = 404; return res.end('not found'); }
    res.setHeader('Content-Type', TYPES[extname(file)] || 'application/octet-stream');
    res.end(readFileSync(file));
  });
  await new Promise(resolve => server.listen(0, resolve));
  return { server, base: `http://localhost:${server.address().port}` };
}
