let stripeClient;

async function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  if (!stripeClient) {
    const { default: Stripe } = await import('stripe');
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeClient;
}

export async function holdFunds({ amountCents, currency = 'eur', description }) {
  const stripe = await getStripe();
  if (!stripe) {
    return {
      provider: 'simulated',
      reference: `sim_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    };
  }
  const intent = await stripe.paymentIntents.create({
    amount: amountCents,
    currency,
    description,
    capture_method: 'manual',
    payment_method_types: ['card'],
    confirm: true,
    payment_method: 'pm_card_visa',
  });
  return { provider: 'stripe', reference: intent.id };
}

export async function releaseFunds(hold) {
  const stripe = await getStripe();
  if (!stripe || hold.provider !== 'stripe') return { released: true };
  await stripe.paymentIntents.capture(hold.reference);
  return { released: true };
}

export async function refundFunds(hold) {
  const stripe = await getStripe();
  if (!stripe || hold.provider !== 'stripe') return { refunded: true };
  await stripe.paymentIntents.cancel(hold.reference);
  return { refunded: true };
}
