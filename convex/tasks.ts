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
    return await ctx.db.query("sessions").order("desc").take(50)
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
    const sessionId = await ctx.db.insert("sessions", {
      sessionName: args.sessionName,
      prompt: args.prompt,
      fileId: args.fileId,
      status: "pending",
      streamRecordingStatus: "pending",
      streamTranscriptStatus: "pending",
      ...(args.extractedContent !== undefined
        ? { extractedContent: args.extractedContent }
        : {}),
    })

    const streamCallType = "default"
    const streamCallId = `session-${sessionId}`

    await ctx.db.patch(sessionId, {
      streamCallType,
      streamCallId,
      streamCallCid: `${streamCallType}:${streamCallId}`,
    })

    return sessionId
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

export const updateSessionRecording = mutation({
  args: {
    callCid: v.string(),
    status: v.union(v.literal("pending"), v.literal("recording"), v.literal("ready"), v.literal("failed")),
    url: v.optional(v.string()),
    filename: v.optional(v.string()),
    recordingType: v.optional(v.string()),
    egressId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_streamCallCid", (q) => q.eq("streamCallCid", args.callCid))
      .unique()

    if (!session) {
      return null
    }

    await ctx.db.patch(session._id, {
      streamRecordingStatus: args.status,
      ...(args.url !== undefined ? { streamRecordingUrl: args.url } : {}),
      ...(args.filename !== undefined ? { streamRecordingFilename: args.filename } : {}),
      ...(args.recordingType !== undefined ? { streamRecordingType: args.recordingType } : {}),
      ...(args.egressId !== undefined ? { streamRecordingEgressId: args.egressId } : {}),
    })

    return session._id
  },
})

export const updateSessionTranscript = mutation({
  args: {
    callCid: v.string(),
    status: v.union(v.literal("pending"), v.literal("recording"), v.literal("ready"), v.literal("failed")),
    url: v.optional(v.string()),
    filename: v.optional(v.string()),
    text: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_streamCallCid", (q) => q.eq("streamCallCid", args.callCid))
      .unique()

    if (!session) {
      return null
    }

    await ctx.db.patch(session._id, {
      streamTranscriptStatus: args.status,
      ...(args.url !== undefined ? { streamTranscriptUrl: args.url } : {}),
      ...(args.filename !== undefined ? { streamTranscriptFilename: args.filename } : {}),
      ...(args.text !== undefined ? { streamTranscriptText: args.text } : {}),
    })

    return session._id
  },
})

export const updateSessionTranscriptSummary = mutation({
  args: {
    callCid: v.string(),
    summary: v.string(),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_streamCallCid", (q) => q.eq("streamCallCid", args.callCid))
      .unique()

    if (!session) {
      return null
    }

    await ctx.db.patch(session._id, {
      streamTranscriptSummary: args.summary,
    })

    return session._id
  },
})
