import { createServerFn } from "@tanstack/react-start"
import { PDFParse } from "pdf-parse"

export const extractPdfText = createServerFn({ method: "POST" })
  .inputValidator((data) => {
    if (!(data instanceof FormData)) {
      throw new Error("Expected FormData")
    }

    const file = data.get("file")
    if (!(file instanceof File)) {
      throw new Error("Expected a PDF file")
    }

    return file
  })
  .handler(async ({ data }) => {
    const arrayBuffer = await data.arrayBuffer()
    const parser = new PDFParse({ data: new Uint8Array(arrayBuffer) })
    const result = await parser.getText()

    return {
      charCount: result.text.length,
      text: result.text,
    }
  })
