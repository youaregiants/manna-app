import { NextRequest } from "next/server";
import { auth } from "@/auth";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Sign in required." }, { status: 401 });
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return Response.json({ error: "Stripe not configured." }, { status: 503 });
  }

  const stripe = new Stripe(stripeKey);
  const { origin } = await req.json() as { origin: string };

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price: process.env.STRIPE_PRICE_ID!,
        quantity: 1,
      },
    ],
    customer_email: session.user.email!,
    metadata: { userId: session.user.id },
    success_url: `${origin}/?upgraded=1`,
    cancel_url:  `${origin}/`,
  });

  return Response.json({ url: checkoutSession.url });
}
