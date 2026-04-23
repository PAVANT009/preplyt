import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  sessions: defineTable({
    sessionName: v.string(),
    prompt: v.string(),
    fileId: v.id("_storage"),
    
    extractedContent: v.optional(v.string()),
    
    // Optional: track the status of your processing
    status: v.optional(v.union(v.literal("pending"), v.literal("processing"), v.literal("completed"), v.literal("failed"))),
  }),
})
