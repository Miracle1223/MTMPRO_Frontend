import { loadStripe } from '@stripe/stripe-js';

export const stripePromise = loadStripe(
  process.env.VUE_APP_STRIPE_PUBLISHABLE_KEY
);
