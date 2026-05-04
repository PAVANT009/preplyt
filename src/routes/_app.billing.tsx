import { createFileRoute } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { Check, CreditCard, Loader2, ShieldCheck, Sparkles } from "lucide-react"
import { useQuery } from "convex/react"
import { useServerFn } from "@tanstack/react-start"

import { api } from "convex/_generated/api"
import {
  billingPlans,
  formatBillingDate,
  formatRupees,
} from "convex/billingShared"
import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
import {
  confirmCheckoutPayment,
  createCheckoutOrder,
} from "#/lib/razorpayBilling"

export const Route = createFileRoute("/_app/billing")({
  component: BillingRoute,
})

type RazorpayCheckoutResponse = {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

type RazorpayCheckoutInstance = {
  open: () => void
}

type RazorpayConstructor = new (options: RazorpayCheckoutOptions) => RazorpayCheckoutInstance

type RazorpayCheckoutOptions = {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  prefill?: {
    name?: string
    email?: string
  }
  theme?: {
    color?: string
  }
  modal?: {
    ondismiss?: () => void
  }
  handler: (response: RazorpayCheckoutResponse) => void | Promise<void>
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor
  }
}

let razorpayScriptPromise: Promise<void> | null = null

function loadRazorpayScript() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay can only load in the browser."))
  }

  if (window.Razorpay) {
    return Promise.resolve()
  }

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script")
      script.src = "https://checkout.razorpay.com/v1/checkout.js"
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => {
        razorpayScriptPromise = null
        reject(new Error("Failed to load Razorpay checkout."))
      }
      document.head.appendChild(script)
    })
  }

  return razorpayScriptPromise
}

function BillingRoute() {
  const data = useQuery(api.billing.getDashboard, {})
  const createCheckoutOrderFn = useServerFn(createCheckoutOrder)
  const confirmCheckoutPaymentFn = useServerFn(confirmCheckoutPayment)

  const [customerName, setCustomerName] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const [checkoutPlanKey, setCheckoutPlanKey] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const currentPlan = data?.summary.currentPlan ?? null

  const paymentRows = useMemo(() => data?.payments ?? [], [data?.payments])

  const handlePay = async (planKey: string) => {
    setCheckoutPlanKey(planKey)
    setErrorMessage(null)
    setStatusMessage(null)

    try {
      await loadRazorpayScript()

      const checkout = await createCheckoutOrderFn({
        data: {
          planKey,
          customerName: customerName.trim() || undefined,
          customerEmail: customerEmail.trim() || undefined,
        },
      })

      if (!window.Razorpay) {
        throw new Error("Razorpay checkout is unavailable.")
      }

      const instance = new window.Razorpay({
        key: checkout.keyId,
        amount: checkout.amountPaise,
        currency: checkout.currency,
        name: "Trackify",
        description: checkout.description,
        order_id: checkout.orderId,
        prefill: {
          name: checkout.customerName || customerName.trim() || undefined,
          email: checkout.customerEmail || customerEmail.trim() || undefined,
        },
        theme: {
          color: "#0f172a",
        },
        modal: {
          ondismiss: () => {
            setCheckoutPlanKey(null)
            setStatusMessage("Checkout closed without payment.")
          },
        },
        handler: async (response) => {
          try {
            setStatusMessage("Verifying payment...")
            await confirmCheckoutPaymentFn({
              data: {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              },
            })
            setStatusMessage("Payment verified and saved.")
          } catch (confirmError) {
            setErrorMessage(
              confirmError instanceof Error
                ? confirmError.message
                : "Payment verification failed.",
            )
          } finally {
            setCheckoutPlanKey(null)
          }
        },
      })

      instance.open()
      setStatusMessage("Razorpay checkout opened.")
    } catch (error) {
      setCheckoutPlanKey(null)
      setErrorMessage(
        error instanceof Error ? error.message : "Checkout failed to start.",
      )
    }
  }

  return (
    <div className="relative px-4 py-8 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,_rgba(34,197,94,0.16),_transparent_30%),radial-gradient(circle_at_top_left,_rgba(59,130,246,0.14),_transparent_34%),linear-gradient(to_bottom,_rgba(2,6,23,0.02),_transparent_60%)]" />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-3xl border border-border bg-card/90 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3.5" />
                Razorpay billing
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-card-foreground">
                Billing
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                Buy credits and manage plans through Razorpay checkout. Payment
                records are saved in Convex after verification.
              </p>
            </div>

            <div className="grid gap-3 rounded-2xl border border-border bg-muted/40 p-4 sm:grid-cols-3">
              <Stat label="Current plan" value={currentPlan?.name ?? "Free"} />
              <Stat
                label="Next billing"
                value={currentPlan?.nextBillingDate ?? "Not scheduled"}
              />
              <Stat
                label="Pending checkouts"
                value={String(data?.summary.pendingPayments ?? 0)}
              />
            </div>
          </div>

          {errorMessage ? (
            <div className="mt-5 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
              {errorMessage}
            </div>
          ) : null}

          {statusMessage ? (
            <div className="mt-5 rounded-2xl border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
              {statusMessage}
            </div>
          ) : null}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
          <div className="space-y-6">
            <section className="rounded-3xl border border-border bg-card/90 p-6 shadow-sm backdrop-blur">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Available plans
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-card-foreground">
                    Choose a package
                  </h2>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="size-3.5" />
                  Verified checkout
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {(data?.plans ?? billingPlans).map((plan) => {
                  const loading = checkoutPlanKey === plan.key

                  return (
                    <article
                      key={plan.key}
                      className={`flex h-full flex-col rounded-3xl border p-5 shadow-sm transition ${
                        plan.highlighted
                          ? "border-primary/30 bg-primary/5"
                          : "border-border bg-background/80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            {plan.name}
                          </p>
                          <h3 className="mt-1 text-2xl font-semibold text-card-foreground">
                            {formatRupees(plan.amountPaise)}
                          </h3>
                        </div>
                        {plan.highlighted ? (
                          <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
                            Popular
                          </span>
                        ) : null}
                      </div>

                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {plan.description}
                      </p>

                      <div className="mt-5 space-y-2 text-sm text-card-foreground">
                        <FeatureRow label={`${plan.credits} credits`} />
                        <FeatureRow label={`${plan.durationDays} day billing cycle`} />
                        <FeatureRow label={`${plan.currency} pricing`} />
                      </div>

                      <Button
                        type="button"
                        className="mt-6 w-full"
                        onClick={() => handlePay(plan.key)}
                        disabled={loading}
                      >
                        {loading ? (
                          <Loader2 className="mr-2 size-4 animate-spin" />
                        ) : (
                          <CreditCard className="mr-2 size-4" />
                        )}
                        {loading ? "Opening..." : "Pay with Razorpay"}
                      </Button>
                    </article>
                  )
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-border bg-card/90 p-6 shadow-sm backdrop-blur">
              <div className="mb-5">
                <p className="text-sm font-medium text-muted-foreground">
                  Payment history
                </p>
                <h2 className="mt-1 text-xl font-semibold text-card-foreground">
                  Recent transactions
                </h2>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-muted/60 text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Plan</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Order</th>
                      <th className="px-4 py-3 font-medium">Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentRows.length > 0 ? (
                      paymentRows.map((payment) => (
                        <tr key={payment._id} className="border-t border-border">
                          <td className="px-4 py-3 font-medium text-card-foreground">
                            {payment.planName}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {formatRupees(payment.amountPaise)}
                          </td>
                          <td className="px-4 py-3">
                            <StatusPill status={payment.status} />
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {payment.razorpayOrderId}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {formatBillingDate(payment.paidAt ?? payment._creationTime)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-8 text-center text-muted-foreground"
                        >
                          No payments recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-border bg-card/90 p-6 shadow-sm backdrop-blur">
              <p className="text-sm font-medium text-muted-foreground">
                Checkout details
              </p>
              <h2 className="mt-1 text-xl font-semibold text-card-foreground">
                Prefill customer info
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                This is optional, but it helps Razorpay show a cleaner checkout
                form.
              </p>

              <div className="mt-5 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">
                    Name
                  </label>
                  <Input
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Your name"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">
                    Email
                  </label>
                  <Input
                    value={customerEmail}
                    onChange={(event) => setCustomerEmail(event.target.value)}
                    placeholder="you@example.com"
                    type="email"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-border bg-card/90 p-6 shadow-sm backdrop-blur">
              <p className="text-sm font-medium text-muted-foreground">
                Billing summary
              </p>
              <h2 className="mt-1 text-xl font-semibold text-card-foreground">
                Active subscription
              </h2>

              <div className="mt-5 space-y-4">
                <SummaryRow
                  label="Plan"
                  value={currentPlan?.name ?? "Free"}
                />
                <SummaryRow
                  label="Credits"
                  value={currentPlan ? String(currentPlan.credits) : "0"}
                />
                <SummaryRow
                  label="Amount"
                  value={currentPlan?.amount ?? formatRupees(0)}
                />
                <SummaryRow
                  label="Next billing"
                  value={currentPlan?.nextBillingDate ?? "Not scheduled"}
                />
              </div>
            </section>

            <section className="rounded-3xl border border-border bg-card/90 p-6 shadow-sm backdrop-blur">
              <p className="text-sm font-medium text-muted-foreground">
                How it works
              </p>
              <ol className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
                <li className="flex gap-3">
                  <span className="mt-0.5 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-card-foreground">
                    1
                  </span>
                  Select a plan and start checkout.
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-card-foreground">
                    2
                  </span>
                  Razorpay creates the order and collects payment securely.
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-card-foreground">
                    3
                  </span>
                  The signature is verified in Convex before the payment is saved.
                </li>
              </ol>
            </section>
          </aside>
        </section>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-semibold text-card-foreground">
        {value}
      </p>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border pb-3 last:border-b-0 last:pb-0">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-right text-sm font-medium text-card-foreground">
        {value}
      </p>
    </div>
  )
}

function FeatureRow({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Check className="size-4 text-emerald-500" />
      <span>{label}</span>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const className =
    status === "paid"
      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      : status === "failed"
        ? "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300"
        : "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${className}`}
    >
      {status === "paid" ? "Paid" : status === "failed" ? "Failed" : "Pending"}
    </span>
  )
}
