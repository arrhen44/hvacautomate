// Shared account rules. Files under api/_lib are not deployed as endpoints.
//
// The Stripe account is shared with other products, so a customer or a
// subscription only counts here when its price is in PRICE_TIERS.
import Stripe from 'stripe';
import { SignJWT, jwtVerify } from 'jose';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const TRIAL_DAYS = 14;
const TRIAL_MS = TRIAL_DAYS * 24 * 60 * 60 * 1000;
const SESSION_SECONDS = 365 * 24 * 60 * 60;

const PRICE_TIERS = {
  'price_1TXYAyEGdlEwtdrzU6J5fbvV': 'starter', // $99/mo
  'price_1TXYAyEGdlEwtdrz1iD4T1pW': 'pro',     // $199/mo
  'price_1TXYAzEGdlEwtdrzKH9LfP2Z': 'agency',  // $299/mo
};
/** The plan sold on the site: $199/mo. */
export const PLAN_PRICE = 'price_1TXYAyEGdlEwtdrz1iD4T1pW';

const TIER_RANK = ['starter', 'pro', 'agency'];

// past_due keeps access while Stripe retries the card.
const PAID_STATUSES = ['active', 'trialing', 'past_due'];

/** Tier of an HVACAutomate subscription, or null for another product's. */
export function subscriptionTier(sub) {
  for (const item of sub?.items?.data || []) {
    const tier = PRICE_TIERS[item.price?.id];
    if (tier) return tier;
  }
  return null;
}

/**
 * Every Stripe customer with this email. Payment links create a new customer
 * at checkout, so someone who upgrades from a trial has at least two.
 */
export async function findCustomers(email, customerId) {
  const { data } = await stripe.customers.list({ email, limit: 100 });
  const customers = [...data];
  if (customerId && !customers.some(c => c.id === customerId)) {
    const customer = await stripe.customers.retrieve(customerId);
    if (!customer.deleted) customers.push(customer);
  }
  return customers;
}

/** { tier, trial, customerId } when allowed in, otherwise { error }. */
export async function resolveAccess(customers) {
  let paid = null;
  for (const customer of customers) {
    const subs = await stripe.subscriptions.list({ customer: customer.id, status: 'all', limit: 100 });
    for (const sub of subs.data) {
      const tier = subscriptionTier(sub);
      if (!tier || !PAID_STATUSES.includes(sub.status)) continue;
      if (!paid || TIER_RANK.indexOf(tier) > TIER_RANK.indexOf(paid.tier)) {
        paid = { tier, trial: false, customerId: customer.id };
      }
    }
  }
  if (paid) return paid;

  const trials = customers.filter(c => c.metadata?.trial === 'true');
  const live = trials.find(c => trialEnd(c.metadata) > Date.now());
  if (live) {
    return {
      tier: live.metadata.trial_tier || 'starter',
      trial: true,
      customerId: live.id,
      trialEnd: trialEnd(live.metadata),
    };
  }
  return { error: trials.length ? 'trial_expired' : 'no_subscription' };
}

// Older trials stored only trial_start.
function trialEnd(meta) {
  const end = parseInt(meta.trial_end || '0', 10);
  if (end) return end;
  const start = parseInt(meta.trial_start || '0', 10);
  return start ? start + TRIAL_MS : 0;
}

export function firstNameOf(customers) {
  return customers.find(c => c.name)?.name.split(' ')[0] || 'there';
}

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET);

export function signToken(payload, expiresIn = '365d') {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret());
}

/** Session token from the request's cookies. ha_token is the old cookie name. */
export function sessionToken(req) {
  const cookies = Object.fromEntries(
    (req.headers.cookie || '').split(';').map(c => {
      const [k, ...v] = c.trim().split('=');
      return [k, v.join('=')];
    }).filter(([k]) => k)
  );
  return cookies.ha_session || cookies.ha_token || '';
}

export async function verifyToken(token) {
  return (await jwtVerify(token, secret())).payload;
}

export async function setSession(res, { email, tier, customer_id, name, trial }) {
  const token = await signToken({ email, tier, customer_id, name, trial: trial === true });
  res.setHeader('Set-Cookie',
    `ha_session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_SECONDS}`
  );
}
