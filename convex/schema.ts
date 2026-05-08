import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  sessions: defineTable({
    sessionName: v.string(),
    prompt: v.string(),
    fileId: v.id("_storage"),
    streamCallType: v.optional(v.string()),
    streamCallId: v.optional(v.string()),
    streamCallCid: v.optional(v.string()),
    streamRecordingStatus: v.optional(v.union(v.literal("pending"), v.literal("recording"), v.literal("ready"), v.literal("failed"))),
    streamRecordingUrl: v.optional(v.string()),
    streamRecordingFilename: v.optional(v.string()),
    streamRecordingType: v.optional(v.string()),
    streamRecordingEgressId: v.optional(v.string()),
    streamTranscriptStatus: v.optional(v.union(v.literal("pending"), v.literal("recording"), v.literal("ready"), v.literal("failed"))),
    streamTranscriptUrl: v.optional(v.string()),
    streamTranscriptFilename: v.optional(v.string()),
    streamTranscriptText: v.optional(v.string()),
    streamTranscriptSummary: v.optional(v.string()),
    
    extractedContent: v.optional(v.string()),
    
    // Optional: track the status of your processing
    status: v.optional(v.union(v.literal("pending"), v.literal("processing"), v.literal("completed"), v.literal("failed"))),
  })
    .index("by_streamCallCid", ["streamCallCid"]),
  billingPayments: defineTable({
    planKey: v.string(),
    planName: v.string(),
    amountPaise: v.number(),
    currency: v.string(),
    credits: v.number(),
    durationDays: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed"),
    ),
    razorpayOrderId: v.string(),
    razorpayPaymentId: v.optional(v.string()),
    razorpaySignature: v.optional(v.string()),
    receipt: v.string(),
    customerName: v.optional(v.string()),
    customerEmail: v.optional(v.string()),
    notes: v.optional(v.string()),
    paidAt: v.optional(v.number()),
    failureReason: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_razorpayOrderId", ["razorpayOrderId"]),
})
