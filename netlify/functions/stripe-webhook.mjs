import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY  // service role — bypassa RLS
);

export default async function handler(req, context) {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const sig = req.headers.get("stripe-signature");
  const rawBody = await req.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature inválida:", err.message);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  try {
    switch (event.type) {

      // Pagamento único (R$ 29) confirmado
      case "checkout.session.completed": {
        const session = event.data.object;
        const { user_id, plan } = session.metadata;

        if (plan === "single") {
          await supabase
            .from("subscriptions")
            .upsert({
              user_id,
              plan: "single",
              events_remaining: 1,
              stripe_customer_id: session.customer,
              updated_at: new Date().toISOString(),
            }, { onConflict: "user_id" });
        }

        // Anual: aguarda invoice.payment_succeeded abaixo
        break;
      }

      // Assinatura anual ativada ou renovada
      case "invoice.payment_succeeded": {
        const invoice = event.data.object;
        if (invoice.billing_reason !== "subscription_create" &&
            invoice.billing_reason !== "subscription_cycle") break;

        const subscription = await stripe.subscriptions.retrieve(
          invoice.subscription
        );

        const user_id = subscription.metadata?.user_id;
        if (!user_id) break;

        const validUntil = new Date(
          subscription.current_period_end * 1000
        ).toISOString();

        await supabase
          .from("subscriptions")
          .upsert({
            user_id,
            plan: "annual",
            events_remaining: null,       // ilimitado
            stripe_customer_id: invoice.customer,
            stripe_subscription_id: invoice.subscription,
            valid_until: validUntil,
            updated_at: new Date().toISOString(),
          }, { onConflict: "user_id" });

        break;
      }

      // Assinatura anual cancelada
      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const user_id = subscription.metadata?.user_id;
        if (!user_id) break;

        await supabase
          .from("subscriptions")
          .update({
            plan: "free",
            events_remaining: 0,
            stripe_subscription_id: null,
            valid_until: null,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user_id);

        break;
      }

      default:
        console.log(`Evento ignorado: ${event.type}`);
    }
  } catch (err) {
    console.error("Erro ao processar evento:", err);
    return new Response("Erro interno", { status: 500 });
  }

  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

export const config = {
  path: "/api/stripe-webhook",
};