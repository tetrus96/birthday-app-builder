// netlify/functions/kiwify-webhook.mjs — Recebe eventos de compra da Kiwify
// e libera o plano no app (tabela subscriptions).
//
// Documentação oficial: docs.kiwify.com.br — "Receber e validar webhooks".
// Cada evento é um POST JSON na URL cadastrada, com query `?signature=` =
// HMAC-SHA1 hexadecimal minúsculo do corpo cru, chave = token do webhook.
// Sem outros headers de autenticação. 2xx confirma a entrega; qualquer
// outro status (ou sem resposta em 40s) faz a Kiwify reenviar.
//
// Env necessária: KIWIFY_WEBHOOK_TOKEN (token do webhook, cadastrado no
// painel da Kiwify em Configurações > Webhooks). SUPABASE_URL e
// SUPABASE_SERVICE_ROLE_KEY já existem no Netlify.
//
// Produtos (slugs dos checkouts / valores em centavos):
//   Básico R$ 9,90/mês  -> single  (slug 8mUkDVf, 990)
//   Plus R$ 19,90/festa -> single  (slug Jk2E9vV, 1990)
//   Buffet Anual R$ 299 -> annual (slug kNXHB67, 29900 ou 3092 a parcela)
//
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// ── Verificação da assinatura (exportada para teste offline) ────────────────
// Retorna true só se a assinatura for o HMAC-SHA1 hex do corpo cru com o token.
export function verifyKiwifySignature(rawBody, signature, token) {
  if (!token || !signature) return false;
  const expected = crypto
    .createHmac("sha1", token)
    .update(rawBody, "utf8")
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(String(signature).trim().toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Cliente Supabase criado por chamada (não no top-level) para o módulo
// continuar importável sem envs (teste offline da assinatura).
function getSupabase() {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY // service role — bypassa RLS
  );
}

const PRODUCT_BY_SLUG = {
  "8mUkDVf": "single", // Básico
  Jk2E9vV: "single", // Plus
  kNXHB67: "annual", // Buffet Anual
};

const AMOUNT_TO_PLAN = {
  990: "single", // Básico R$ 9,90
  1990: "single", // Plus R$ 19,90
  29900: "annual", // Buffet Anual R$ 299,00
  3092: "annual", // Buffet Anual em 12x de R$ 30,92
};

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

function oneYearFromNow() {
  return new Date(Date.now() + ONE_YEAR_MS).toISOString();
}

// Identifica o plano de uma compra. Retorna { plan: 'single'|'annual',
// validUntil: string|null } ou null quando não dá para mapear.
//
// A ORDEM IMPORTA: o plano é decidido pelo produto (slug/valor) ANTES de
// olhar o objeto Subscription. Básico (R$ 9,90/mês) e Plus (R$ 19,90)
// são assinaturas mensais na Kiwify — as cobranças trazem Subscription
// com access_until, mas o plano deles é 'single' (1 crédito por cobrança),
// não 'annual' (ilimitado). O access_until só define a validade quando
// o plano já é annual (Buffet Anual). Só quando o produto não dá para
// identificar é que um access_until presente vira annual por fallback.
export function identifyPurchase(payload) {
  const sub = payload.Subscription ?? payload.subscription ?? null;
  const accessUntil =
    sub?.customer_access?.access_until ?? sub?.access_until ?? null;

  const productId = payload.Product?.product_id ?? payload.product_id ?? null;
  let plan = null;
  if (productId && PRODUCT_BY_SLUG[productId]) {
    plan = PRODUCT_BY_SLUG[productId];
  } else {
    const amount = payload.Commissions?.charge_amount ?? payload.charge_amount ?? null;
    if (typeof amount === "number" && AMOUNT_TO_PLAN[amount]) {
      plan = AMOUNT_TO_PLAN[amount];
    }
  }

  if (!plan) {
    // Fallback: assinatura com acesso até data conhecida e produto
    // desconhecido — trata como annual com essa validade.
    if (accessUntil) {
      return { plan: "annual", validUntil: accessUntil };
    }
    return null;
  }

  const validUntil = plan === "annual" ? (accessUntil ?? oneYearFromNow()) : null;
  return { plan, validUntil };
}

async function findUserByEmail(supabase, email) {
  const { data, error } = await supabase.auth.admin.getUserByEmail(email);
  if (error || !data?.user) return null;
  return data.user;
}

// Concede o plano a um usuário. Retorna 'granted' ou 'granted_kept'
// (quando o usuário já tem Buffet Anual válido e a compra era single —
// não rebaixa quem já paga o anual).
async function grantPlan(supabase, userId, plan, validUntil) {
  const { data: current } = await supabase
    .from("subscriptions")
    .select("plan, events_remaining, valid_until")
    .eq("user_id", userId)
    .single();

  if (plan === "single") {
    const hasValidAnnual =
      current?.plan === "annual" &&
      current.valid_until &&
      new Date(current.valid_until) > new Date();
    if (hasValidAnnual) return "granted_kept";

    // ATENÇÃO: valid_until = null é OBRIGATÓRIO aqui. A migração do modo
    // teste faz consume_event_credit checar valid_until também para
    // free/single — um ex-testador com valid_until vencido continuaria
    // bloqueado mesmo depois de pagar se a validade antiga fosse mantida.
    await supabase.from("subscriptions").upsert(
      {
        user_id: userId,
        plan: "single",
        events_remaining: (current?.events_remaining ?? 0) + 1,
        valid_until: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    return "granted";
  }

  // annual: eventos ilimitados com validade (access_until ou agora + 1 ano).
  await supabase.from("subscriptions").upsert(
    {
      user_id: userId,
      plan: "annual",
      events_remaining: null,
      valid_until: validUntil ?? oneYearFromNow(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
  return "granted";
}

export default async function handler(req, context) {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const token = process.env.KIWIFY_WEBHOOK_TOKEN;
  if (!token) {
    console.error("KIWIFY_WEBHOOK_TOKEN não configurado.");
    return new Response("Webhook não configurado", { status: 500 });
  }

  // A assinatura é sobre o corpo EXATO — ler como texto antes de parsear.
  const rawBody = await req.text();
  const signature = new URL(req.url).searchParams.get("signature");

  if (!verifyKiwifySignature(rawBody, signature, token)) {
    console.error("Assinatura do webhook Kiwify inválida.");
    return new Response("Assinatura inválida", { status: 401 });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return new Response("JSON inválido", { status: 400 });
  }

  const eventType = payload.webhook_event_type ?? "unknown";
  const orderId = payload.order_id ?? null;
  const email = payload.Customer?.email ?? payload.customer?.email ?? null;
  const customerName =
    payload.Customer?.full_name ?? payload.customer?.full_name ?? null;
  const sub = payload.Subscription ?? payload.subscription ?? null;
  const accessUntil =
    sub?.customer_access?.access_until ?? sub?.access_until ?? null;
  const amount =
    payload.Commissions?.charge_amount ?? payload.charge_amount ?? null;

  const supabase = getSupabase();

  try {
    // ── Idempotência: (order_id, webhook_event_type) já processado? ─────────
    // Sem order_id não dá para deduplicar — processa sem gravar linha.
    if (orderId) {
      const { data: existing } = await supabase
        .from("kiwify_orders")
        .select("id, status")
        .eq("order_id", orderId)
        .eq("webhook_event_type", eventType)
        .maybeSingle();

      if (existing) {
        console.log(`Evento duplicado ignorado: ${eventType} ${orderId} (${existing.status})`);
        return jsonOk();
      }
    }

    // Grava a linha de auditoria antes de processar (status 'received').
    // Se a inserção falhar por corrida (duplicata simultânea), ignora.
    let orderRowId = null;
    if (orderId) {
      const { data: inserted, error: insertError } = await supabase
        .from("kiwify_orders")
        .insert({
          order_id: orderId,
          webhook_event_type: eventType,
          customer_email: email,
          customer_name: customerName,
          amount_cents: typeof amount === "number" ? amount : null,
          access_until: accessUntil,
          status: "received",
          raw: payload,
        })
        .select("id")
        .single();

      if (insertError) {
        // Corrida com outra entrega do mesmo evento: já existe, não reprocessa.
        if (insertError.code === "23505") {
          console.log(`Evento duplicado ignorado (corrida): ${eventType} ${orderId}`);
          return jsonOk();
        }
        throw insertError;
      }
      orderRowId = inserted?.id ?? null;
    }

    const setStatus = async (status, userId = null) => {
      if (!orderRowId) return;
      await supabase
        .from("kiwify_orders")
        .update({
          status,
          user_id: userId,
          granted_at: status === "granted" || status === "granted_kept"
            ? new Date().toISOString()
            : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderRowId);
    };

    const setProductKey = async (productKey) => {
      if (!orderRowId) return;
      await supabase
        .from("kiwify_orders")
        .update({ product_key: productKey, updated_at: new Date().toISOString() })
        .eq("id", orderRowId);
    };

    switch (eventType) {
      case "order_approved":
      case "subscription_renewed": {
        const identified = identifyPurchase(payload);
        if (!identified) {
          console.log(`Compra sem produto mapeável: ${eventType} ${orderId} (valor ${amount})`);
          await setStatus("unmapped");
          break;
        }
        await setProductKey(identified.plan);

        if (!email) {
          console.log(`Compra aprovada sem e-mail do cliente: ${eventType} ${orderId}`);
          await setStatus("unmapped");
          break;
        }

        const user = await findUserByEmail(supabase, email);
        if (!user) {
          // Conta ainda não existe no app: fica pendente e é resgatada
          // depois pelo RPC claim_pending_purchases quando o usuário
          // criar a conta com o mesmo e-mail.
          console.log(`Compra pendente (sem conta): ${email} — ${eventType} ${orderId}`);
          await setStatus("pending");
          break;
        }

        const result = await grantPlan(supabase, user.id, identified.plan, identified.validUntil);
        console.log(`Plano liberado: ${identified.plan} para ${email} (${result}) — ${eventType} ${orderId}`);
        await setStatus(result, user.id);
        break;
      }

      case "order_refunded":
      case "chargeback": {
        // Reversão best-effort: single perde 1 crédito (se ainda tiver);
        // annual tem a validade revogada. Não apaga festas já criadas.
        const status = eventType === "order_refunded" ? "refunded" : "chargedback";
        if (email) {
          const user = await findUserByEmail(supabase, email);
          if (user) {
            const { data: current } = await supabase
              .from("subscriptions")
              .select("plan, events_remaining")
              .eq("user_id", user.id)
              .single();
            if (current?.plan === "single" && (current.events_remaining ?? 0) > 0) {
              await supabase
                .from("subscriptions")
                .update({
                  events_remaining: current.events_remaining - 1,
                  updated_at: new Date().toISOString(),
                })
                .eq("user_id", user.id);
            } else if (current?.plan === "annual") {
              await supabase
                .from("subscriptions")
                .update({
                  valid_until: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                })
                .eq("user_id", user.id);
            }
            console.log(`Reembolso/chargeback aplicado: ${email} — ${eventType} ${orderId}`);
            await setStatus(status, user.id);
            break;
          }
        }
        console.log(`Reembolso/chargeback sem usuário localizado: ${eventType} ${orderId}`);
        await setStatus(status);
        break;
      }

      case "subscription_canceled": {
        const hasAccess = sub?.customer_access?.has_access;
        if (email) {
          const user = await findUserByEmail(supabase, email);
          if (user) {
            // Só mexe na validade de quem é annual. Quem é single (ex.:
            // cancelou o Básico mensal) mantém os créditos já pagos; só
            // param de chegar renovações. Sem esse guarda, um access_until
            // vencido travaria os créditos single (consume checa validade).
            const { data: current } = await supabase
              .from("subscriptions")
              .select("plan")
              .eq("user_id", user.id)
              .single();
            if (current?.plan === "annual") {
              if (accessUntil) {
                // Acesso mantido até o fim do período pago.
                await supabase
                  .from("subscriptions")
                  .update({
                    valid_until: accessUntil,
                    updated_at: new Date().toISOString(),
                  })
                  .eq("user_id", user.id);
              } else if (hasAccess === false) {
                await supabase
                  .from("subscriptions")
                  .update({
                    valid_until: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                  })
                  .eq("user_id", user.id);
              }
            }
            console.log(`Assinatura cancelada: ${email} — ${eventType} ${orderId}`);
            await setStatus("canceled", user.id);
            break;
          }
        }
        console.log(`Cancelamento sem usuário/subscription para aplicar: ${eventType} ${orderId}`);
        await setStatus("ignored");
        break;
      }

      // Só acompanhar: boleto/pix gerado, pedido recusado, atraso, outros.
      case "subscription_late":
      case "pix_created":
      case "billet_created":
      case "order_rejected":
      default:
        console.log(`Evento Kiwify registrado sem ação: ${eventType} ${orderId ?? ""}`);
        await setStatus("ignored");
        break;
    }
  } catch (err) {
    console.error("Erro ao processar webhook Kiwify:", err);
    // 500 faz a Kiwify reenviar o evento.
    return new Response("Erro interno", { status: 500 });
  }

  return jsonOk();
}

function jsonOk() {
  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

export const config = {
  path: "/api/kiwify-webhook",
};
