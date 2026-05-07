import { createServerFn } from "@tanstack/react-start"
import { ConvexHttpClient } from "convex/browser"
import { api } from "convex/_generated/api"

type BillingPlan = {
  key: "starter" | "growth" | "team"
  name: string
  description: string
  amountPaise: number
  currency: "INR"
  credits: number
  durationDays: number
}

const billingPlans: BillingPlan[] = [
  {
    key: "starter",
    name: "Starter",
    description: "Best for solo practice and light usage.",
    amountPaise: 100,
    currency: "INR",
    credits: 1,
    durationDays: 30,
  },
  {
    key: "growth",
    name: "Growth",
    description: "For frequent interview prep and PDF analysis.",
    amountPaise: 200,
    currency: "INR",
    credits: 2,
    durationDays: 30,
  },
  {
    key: "team",
    name: "Team",
    description: "For teams running regular interview practice.",
    amountPaise: 300,
    currency: "INR",
    credits: 3,
    durationDays: 30,
  },
]

type CreateCheckoutInput = {
  planKey: string
  customerName?: string
  customerEmail?: string
}

type CheckoutResult = {
  keyId: string
  orderId: string
  paymentRecordId: string
  amountPaise: number
  currency: string
  receipt: string
  planKey: string
  planName: string
  description: string
  customerName: string
  customerEmail: string
}

type PaymentConfirmationResult = {
  ok: true
  paymentRecordId: string
  status: "pending" | "paid" | "failed"
}

type RazorpayOrderResponse = {
  id: string
  amount: number
  currency: string
  receipt: string
  status: string
}

function getBillingPlan(planKey: string) {
  return billingPlans.find((plan) => plan.key === planKey) ?? null
}

function getConvexClient() {
  const convexUrl =
    process.env.VITE_CONVEX_URL?.trim() || process.env.CONVEX_URL?.trim()
  if (!convexUrl) {
    throw new Error("VITE_CONVEX_URL is not configured")
  }

  return new ConvexHttpClient(convexUrl)
}

function getRazorpayCredentials() {
  const keyId =
    process.env.RAZORPAY_KEY_ID?.trim() ||
    process.env.VITE_RAZORPAY_KEY_ID?.trim() ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim()
  const keySecret =
    process.env.RAZORPAY_KEY_SECRET?.trim() ||
    process.env.VITE_RAZORPAY_KEY_SECRET?.trim()

  if (!keyId) {
    throw new Error("VITE_RAZORPAY_KEY_ID is not configured")
  }

  if (!keySecret) {
    throw new Error("VITE_RAZORPAY_KEY_SECRET is not configured")
  }

  return { keyId, keySecret }
}

function buildBasicAuth(keyId: string, keySecret: string) {
  return Buffer.from(`${keyId}:${keySecret}`).toString("base64")
}

export const createCheckoutOrder = createServerFn({ method: "POST" })
  .inputValidator((data: CreateCheckoutInput) => {
    if (!data || typeof data !== "object") {
      throw new Error("Expected checkout input")
    }

    if (typeof data.planKey !== "string") {
      throw new Error("Expected planKey")
    }

    return data
  })
  .handler(async ({ data }): Promise<CheckoutResult> => {
    const plan = getBillingPlan(data.planKey)

    if (!plan) {
      throw new Error("Unknown billing plan.")
    }

    const { keyId, keySecret } = getRazorpayCredentials()
    const receipt = `trackify-${plan.key}-${Date.now().toString(36)}`

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${buildBasicAuth(keyId, keySecret)}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: plan.amountPaise,
        currency: plan.currency,
        receipt,
        notes: {
          app: "trackify",
          planKey: plan.key,
          credits: String(plan.credits),
          durationDays: String(plan.durationDays),
        },
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(
        `Razorpay order creation failed (${response.status}): ${errorText}`,
      )
    }

    const order = (await response.json()) as RazorpayOrderResponse
    const convex = getConvexClient()
    const paymentRecordId = await convex.mutation(api.billing.createPendingPayment, {
      planKey: plan.key,
      planName: plan.name,
      amountPaise: plan.amountPaise,
      currency: plan.currency,
      credits: plan.credits,
      durationDays: plan.durationDays,
      razorpayOrderId: order.id,
      receipt,
      ...(data.customerName ? { customerName: data.customerName } : {}),
      ...(data.customerEmail ? { customerEmail: data.customerEmail } : {}),
      notes: plan.description,
    })

    return {
      keyId,
      orderId: order.id,
      paymentRecordId,
      amountPaise: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      planKey: plan.key,
      planName: plan.name,
      description: plan.description,
      customerName: data.customerName ?? "",
      customerEmail: data.customerEmail ?? "",
    }
  })

export const confirmCheckoutPayment = createServerFn({ method: "POST" })
  .inputValidator((data: {
    orderId: string
    paymentId: string
    signature: string
  }) => {
    if (!data || typeof data !== "object") {
      throw new Error("Expected payment confirmation input")
    }

    if (
      typeof data.orderId !== "string" ||
      typeof data.paymentId !== "string" ||
      typeof data.signature !== "string"
    ) {
      throw new Error("Invalid payment confirmation input")
    }

    return data
  })
  .handler(async ({ data }): Promise<PaymentConfirmationResult> => {
    const { keySecret } = getRazorpayCredentials()
    const signedPayload = `${data.orderId}|${data.paymentId}`
    const { createHmac, timingSafeEqual } = await import("node:crypto")
    const computed = createHmac("sha256", keySecret)
      .update(signedPayload)
      .digest("hex")
    const expectedBuffer = Buffer.from(computed, "hex")
    const receivedBuffer = Buffer.from(data.signature, "hex")

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      throw new Error("Razorpay signature verification failed.")
    }

    const convex = getConvexClient()
    const paymentRecord = await convex.query(api.billing.getPaymentByOrderId, {
      razorpayOrderId: data.orderId,
    })

    if (!paymentRecord) {
      throw new Error("Billing payment record not found.")
    }

    const updated = await convex.mutation(api.billing.confirmPaymentRecord, {
      paymentRecordId: paymentRecord._id,
      razorpayPaymentId: data.paymentId,
      razorpaySignature: data.signature,
    })

    return {
      ok: true,
      paymentRecordId: updated?._id ?? paymentRecord._id,
      status: updated?.status ?? paymentRecord.status,
    }
  })
