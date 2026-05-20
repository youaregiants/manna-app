import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { getUserById } from "@/lib/auth-db";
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

  const user = await getUserById(session.user.id);
  if (!user?.stripeCustomerId) {
    return Response.json({ error: "No active subscription found." }, { status: 404 });
  }

  const stripe = new Stripe(stripeKey);
  const { origin } = await req.json() as { origin: string };

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: origin,
  });

  return Response.json({ url: portalSession.url });
}
