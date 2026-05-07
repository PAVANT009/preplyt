import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  addDays,
  billingPlans,
  formatBillingDate,
  formatRupees,
  getBillingPlan,
} from "./billingShared";

export const getDashboard = query({
  args: {},
  handler: async (ctx) => {
    const payments = await ctx.db
      .query("billingPayments")
      .order("desc")
      .take(12);
    const latestPaid = await ctx.db
      .query("billingPayments")
      .withIndex("by_status", (q) => q.eq("status", "paid"))
      .order("desc")
      .take(1);

    const currentPlanPayment = latestPaid[0] ?? null;
    const currentPlanDefinition = currentPlanPayment
      ? (billingPlans.find((plan) => plan.key === currentPlanPayment.planKey) ??
        null)
      : null;
    const nextBillingAt =
      currentPlanPayment?.paidAt && currentPlanPayment.durationDays
        ? addDays(currentPlanPayment.paidAt, currentPlanPayment.durationDays)
        : null;

    return {
      plans: billingPlans,
      payments,
      summary: {
        currentPlan: currentPlanDefinition
          ? {
              name: currentPlanDefinition.name,
              key: currentPlanDefinition.key,
              amount: formatRupees(currentPlanDefinition.amountPaise),
              credits: currentPlanDefinition.credits,
              status: "Active" as const,
              nextBillingDate: formatBillingDate(nextBillingAt),
            }
          : currentPlanPayment
            ? {
                name: currentPlanPayment.planName,
                key: currentPlanPayment.planKey,
                amount: formatRupees(currentPlanPayment.amountPaise),
                credits: currentPlanPayment.credits,
                status: "Active" as const,
                nextBillingDate: formatBillingDate(nextBillingAt),
              }
            : {
                name: "Free",
                key: "free",
                amount: formatRupees(0),
                credits: 0,
                status: "Inactive" as const,
                nextBillingDate: "Not scheduled",
              },
        paidPayments: latestPaid.length,
        pendingPayments: payments.filter(
          (payment) => payment.status === "pending",
        ).length,
      },
    };
  },
});

export const getPaymentByOrderId = query({
  args: { razorpayOrderId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("billingPayments")
      .withIndex("by_razorpayOrderId", (q) =>
        q.eq("razorpayOrderId", args.razorpayOrderId),
      )
      .unique();
  },
});

export const createPendingPayment = mutation({
  args: {
    planKey: v.string(),
    planName: v.string(),
    amountPaise: v.number(),
    currency: v.string(),
    credits: v.number(),
    durationDays: v.number(),
    razorpayOrderId: v.string(),
    receipt: v.string(),
    customerName: v.optional(v.string()),
    customerEmail: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("billingPayments")
      .withIndex("by_razorpayOrderId", (q) =>
        q.eq("razorpayOrderId", args.razorpayOrderId),
      )
      .unique();

    if (existing) {
      return existing._id;
    }

    return await ctx.db.insert("billingPayments", {
      planKey: args.planKey,
      planName: args.planName,
      amountPaise: args.amountPaise,
      currency: args.currency,
      credits: args.credits,
      durationDays: args.durationDays,
      status: "pending",
      razorpayOrderId: args.razorpayOrderId,
      receipt: args.receipt,
      ...(args.customerName ? { customerName: args.customerName } : {}),
      ...(args.customerEmail ? { customerEmail: args.customerEmail } : {}),
      ...(args.notes ? { notes: args.notes } : {}),
    });
  },
});

export const confirmPaymentRecord = mutation({
  args: {
    paymentRecordId: v.id("billingPayments"),
    razorpayPaymentId: v.string(),
    razorpaySignature: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.paymentRecordId);

    if (!existing) {
      throw new Error("Billing payment record not found.");
    }

    if (
      existing.status === "paid" &&
      existing.razorpayPaymentId === args.razorpayPaymentId &&
      existing.razorpaySignature === args.razorpaySignature
    ) {
      return existing;
    }

    await ctx.db.patch(args.paymentRecordId, {
      status: "paid",
      razorpayPaymentId: args.razorpayPaymentId,
      razorpaySignature: args.razorpaySignature,
      paidAt: Date.now(),
    });

    return await ctx.db.get(args.paymentRecordId);
  },
});

export const markPaymentFailed = mutation({
  args: {
    paymentRecordId: v.id("billingPayments"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.paymentRecordId);

    if (!existing) {
      return null;
    }

    if (existing.status === "paid") {
      return existing;
    }

    await ctx.db.patch(args.paymentRecordId, {
      status: "failed",
      failureReason: args.reason,
    });

    return await ctx.db.get(args.paymentRecordId);
  },
});

export const getPlanByKey = query({
  args: { planKey: v.string() },
  handler: async (_ctx, args) => {
    return getBillingPlan(args.planKey);
  },
});
