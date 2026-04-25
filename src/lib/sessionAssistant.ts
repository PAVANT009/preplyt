import { createServerFn } from "@tanstack/react-start"

type ChatRole = "user" | "assistant"

type ChatMessage = {
  role: ChatRole
  content: string
}

type AskSessionAssistantInput = {
  sessionName: string
  prompt: string
  extractedContent?: string | null
  message: string
  history?: ChatMessage[]
}

type OpenAIResponsesPayload = {
  output_text?: string
  output?: Array<{
    type?: string
    content?: Array<{ type?: string; text?: string }>
  }>
  error?: {
    message?: string
  }
}

function buildInstructions(input: AskSessionAssistantInput) {
  const context = input.extractedContent?.trim() ?? ""
  const trimmedContext =
    context.length > 12000
      ? `${context.slice(0, 12000)}\n\n[Context truncated for token limits.]`
      : context

  return [
    `You are a voice chat assistant for the session "${input.sessionName}".`,
    "Follow the user's prompt closely.",
    "Use the extracted reference text when it is relevant.",
    "If the reference text does not contain the answer, say so clearly.",
    "Keep replies conversational and easy to speak aloud.",
    "",
    "Session prompt:",
    input.prompt.trim() || "(no prompt provided)",
    "",
    "Reference text:",
    trimmedContext || "(no extracted text provided)",
  ].join("\n")
}

function buildConversationInput(history: ChatMessage[], message: string) {
  return [
    ...history.map((entry) => ({
      role: entry.role,
      content: [
        {
          type: "input_text" as const,
          text: entry.content,
        },
      ],
    })),
    {
      role: "user" as const,
      content: [
        {
          type: "input_text" as const,
          text: message,
        },
      ],
    },
  ]
}

export const askSessionAssistant = createServerFn({ method: "POST" })
  .inputValidator((data: AskSessionAssistantInput) => {
    if (!data || typeof data !== "object") {
      throw new Error("Expected session assistant input")
    }

    if (typeof data.sessionName !== "string") {
      throw new Error("Expected sessionName to be a string")
    }

    if (typeof data.prompt !== "string") {
      throw new Error("Expected prompt to be a string")
    }

    if (typeof data.message !== "string") {
      throw new Error("Expected message to be a string")
    }

    if (data.history && !Array.isArray(data.history)) {
      throw new Error("Expected history to be an array")
    }

    return data
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured")
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_CHAT_MODEL || "gpt-5.2",
        instructions: buildInstructions(data),
        input: buildConversationInput(data.history ?? [], data.message),
      }),
    })

    const payload = (await response.json()) as OpenAIResponsesPayload

    if (!response.ok) {
      throw new Error(
        payload.error?.message || "OpenAI request failed",
      )
    }

    const answer = payload.output_text?.trim()
    if (!answer) {
      throw new Error("OpenAI returned an empty answer")
    }

    return { answer }
  })
