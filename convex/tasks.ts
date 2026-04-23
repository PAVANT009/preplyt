import { v } from "convex/values"
import { mutation, query } from "./_generated/server"


const statusValidator = v.union(
  v.literal("pending"),
  v.literal("processing"),
  v.literal("completed"),
  v.literal("failed")
);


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
    extractedContent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("sessions", {
      sessionName: args.sessionName,
      prompt: args.prompt,
      fileId: args.fileId,
      status: "pending",
      ...(args.extractedContent !== undefined
        ? { extractedContent: args.extractedContent }
        : {}),
    })
  },
})

export const getSession = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.sessionId);
  },
});

export const updateSessionText = mutation({
  args: { 
    sessionId: v.id("sessions"), 
    text: v.string() 
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.sessionId, {
      extractedContent: args.text, // Better name suggestion!
    });
  },
});

export const changeStateExtractedContent= mutation({
  args: {
    sessionId: v.id("sessions"),
    status: v.optional(statusValidator)
  },
  handler: async (ctx,args) => {
    await ctx.db.patch(args.sessionId, {
      status: args.status
    })
  }
})
