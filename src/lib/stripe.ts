// src/lib/stripe.ts
import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error(
        "STRIPE_SECRET_KEY environment variable is not defined. Ensure it is set in your Secrets config."
      );
    }
    stripeInstance = new Stripe(key, {
      apiVersion: "2025-01-27" as any, // Premium up-to-date Stripe client setting
    });
  }
  return stripeInstance;
}
