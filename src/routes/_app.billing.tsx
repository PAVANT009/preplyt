import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { useQuery } from "convex/react"
import { useServerFn } from "@tanstack/react-start"

import { api } from "convex/_generated/api"
import { billingPlans } from "convex/billingShared"
import {
  confirmCheckoutPayment,
  createCheckoutOrder,
} from "#/lib/razorpayBilling"
import BillingPage from "#/components/billing/billing-page"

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

type RazorpayConstructor = new (
  options: RazorpayCheckoutOptions,
) => RazorpayCheckoutInstance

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
    <BillingPage
      plans={data?.plans ?? billingPlans}
      loadingPlanKey={checkoutPlanKey}
      onSelectPlan={handlePay}
      customerName={customerName}
      onCustomerNameChange={setCustomerName}
      customerEmail={customerEmail}
      onCustomerEmailChange={setCustomerEmail}
      statusMessage={statusMessage}
      errorMessage={errorMessage}
    />
  )
}
