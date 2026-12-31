// The real Stripe library talking to a Stripe SANDBOX, never the live account.
// The site's code uses the live $199 price id, so it is swapped for a test one.
import RealStripe from 'stripe';

const LIVE_PRICE = 'price_1TXYAyEGdlEwtdrz1iD4T1pW';
const LOOKUP_KEY = 'hvacautomate_sandbox_199';

export async function sandboxStripe() {
  const stripe = new RealStripe(process.env.STRIPE_SECRET_KEY, { httpClient: RealStripe.createFetchHttpClient() });

  // Reads only until Stripe itself says this is not a live key
  const balance = await stripe.balance.retrieve();
  if (balance.livemode !== false) throw new Error('STOPPED: this is a live Stripe key. Use a sandbox key.');

  const found = await stripe.prices.list({ lookup_keys: [LOOKUP_KEY], active: true });
  const price = found.data[0] || await stripe.prices.create({
    currency: 'usd', unit_amount: 19900, recurring: { interval: 'month' }, lookup_key: LOOKUP_KEY,
    product_data: { name: 'HVACAutomate Follow-Up Autopilot (test)' },
  });

  const asLive = sub => {
    for (const item of sub.items.data) if (item.price.id === price.id) item.price.id = LIVE_PRICE;
    return sub;
  };
  const { sessions } = stripe.checkout;
  const create = sessions.create.bind(sessions);
  sessions.create = async (params, options) => {
    const session = await create({
      ...params,
      line_items: params.line_items.map(i => ({ ...i, price: i.price === LIVE_PRICE ? price.id : i.price })),
    }, options);
    if (session.livemode !== false) throw new Error('STOPPED: live checkout session');
    return session;
  };
  const subs = stripe.subscriptions;
  const [list, retrieve] = [subs.list.bind(subs), subs.retrieve.bind(subs)];
  subs.list = async (...args) => {
    const page = await list(...args);
    page.data.forEach(asLive);
    return page;
  };
  subs.retrieve = async (...args) => asLive(await retrieve(...args));
  return { stripe, asLive };
}
