import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PRICES = {
  single: process.env.STRIPE_PRICE_SINGLE,   // R$ 29 one-time
  annual: process.env.STRIPE_PRICE_ANNUAL,   // R$ 299/ano recurring
};

export default async function handler(req, context) {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const { plan, userId, userEmail } = body;

  if (!plan || !PRICES[plan]) {
    return new Response("Plano inválido", { status: 400 });
  }

  if (!userId || !userEmail) {
    return new Response("Usuário não autenticado", { status: 401 });
  }

  const origin = req.headers.get("origin") || "https://niverfest.netlify.app";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: plan === "annual" ? "subscription" : "payment",
      customer_email: userEmail,
      line_items: [
        {
          price: PRICES[plan],
          quantity: 1,
        },
      ],
      metadata: {
        user_id: userId,
        plan,
      },
      success_url: `${origin}/event/new?plan=${plan}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/plans?canceled=true`,
      // Localização BR
      locale: "pt-BR",
      payment_method_types: plan === "annual"
        ? ["card"]
        : ["card", "boleto"],
    });

    return new Response(JSON.stringify({ url: session.url }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Stripe error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export const config = {
  path: "/api/create-checkout",
};