export type BillingPlanKey = "starter" | "growth" | "team"

export type BillingPlan = {
  key: BillingPlanKey
  name: string
  description: string
  amountPaise: number
  currency: "INR"
  credits: number
  durationDays: number
  highlighted?: boolean
}

export type BillingPayment = {
  _id: string
  _creationTime: number
  planKey: BillingPlanKey | string
  planName: string
  amountPaise: number
  currency: string
  credits: number
  durationDays: number
  status: "pending" | "paid" | "failed"
  razorpayOrderId: string
  razorpayPaymentId?: string
  receipt: string
  customerName?: string
  customerEmail?: string
  notes?: string
  paidAt?: number
  failureReason?: string
}

export const billingPlans: BillingPlan[] = [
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
    highlighted: true,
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

export function getBillingPlan(planKey: string) {
  return billingPlans.find((plan) => plan.key === planKey) ?? null
}

export function formatRupees(amountPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountPaise / 100)
}

export function formatBillingDate(value: number | null | undefined) {
  if (!value) {
    return "Not set"
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value)
}

export function addDays(timestamp: number, days: number) {
  return timestamp + days * 24 * 60 * 60 * 1000
}
