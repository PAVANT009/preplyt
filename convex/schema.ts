import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  sessions: defineTable({
    sessionName: v.string(),
    prompt: v.string(),
    fileId: v.id("_storage"),
  }),
})
