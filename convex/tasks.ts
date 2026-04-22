import { v } from "convex/values"
import { mutation, query } from "./_generated/server"

export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("sessions").order("desc").take(10)
  },
})

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl()
  },
})

export const createSession = mutation({
  args: {
    sessionName: v.string(),
    prompt: v.string(),
    fileId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("sessions", {
      sessionName: args.sessionName,
      prompt: args.prompt,
      fileId: args.fileId,
    })
  },
})
