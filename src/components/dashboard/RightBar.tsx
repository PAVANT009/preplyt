import { BadgeCheckIcon } from "lucide-react"
import { useEffect, useState, type FormEvent } from "react"
import { useMutation } from "convex/react"
import { useServerFn } from "@tanstack/react-start"

import { api } from "convex/_generated/api"
import { extractPdfText } from "@/lib/extractPdfText"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "../ui/drawer"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"
import { useNavigate } from "@tanstack/react-router"
import type { Id } from "convex/_generated/dataModel"

type RightbarProps = {
  open: boolean
  setOpen: (open: boolean) => void
}

export function Rightbar({ open, setOpen }: RightbarProps) {
  const [container, setContainer] = useState<HTMLElement | null>(null)
  const [sessionName, setSessionName] = useState("")
  const [prompt, setPrompt] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const generateUploadUrl = useMutation(api.tasks.generateUploadUrl)
  const createSession = useMutation(api.tasks.createSession)
  const changeStateExtractedContent = useMutation(api.tasks.changeStateExtractedContent)
  const updateSessionText = useMutation(api.tasks.updateSessionText)
  const extractPdfTextFn = useServerFn(extractPdfText)
  const [ stateOfFile,setStateOfFile ]= useState<"pending"|"processing"|"completed"|"failed">("pending")

  useEffect(() => {
    setContainer(document.body)
  }, [])

  const resetForm = () => {
    setSessionName("")
    setPrompt("")
    setFile(null)
    setError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!file) {
      setError("Please choose a file.")
      return
    }

    if (!sessionName.trim() || !prompt.trim()) {
      setError("Session name and prompt are required.")
      return
    }

    setIsSubmitting(true)

    try {
      const uploadUrl = await generateUploadUrl()
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
        body: file,
      })

      if (!uploadResponse.ok) {
        throw new Error("File upload failed.")
      }

      const { storageId } = (await uploadResponse.json()) as {
        storageId: string
      }
      const sessionId = await createSession({
        sessionName: sessionName.trim(),
        prompt: prompt.trim(),
        fileId: storageId as Id<"_storage">, 
      })


      await changeStateExtractedContent({
        sessionId:sessionId,
        status:"processing"
      }) 
      setStateOfFile("processing")
      let extractedContent: string | undefined
      try {
        const formData = new FormData()
        formData.append("file", file)
        const parsed = await extractPdfTextFn({ data: formData })
        extractedContent = parsed.text
        await changeStateExtractedContent({
          sessionId:sessionId,
          status:"completed"
        })
        setStateOfFile("completed")
        await updateSessionText({
          sessionId:sessionId,
          text:extractedContent 
        })
      } catch (parseError) {
        console.warn("PDF parsing failed:", parseError)
        await changeStateExtractedContent({
          sessionId:sessionId,
          status:"failed"
        })
        setStateOfFile("failed")
      }

      

      navigate({
        to:"/session/$id",
        params:{id:sessionId}
      })
      
      resetForm()
      setOpen(false)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      direction="right"
      container={container}
    >
      <DrawerContent size="sm" className="bg-muted px-8 py-3">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DrawerHeader className="px-0">
            <div className="flex items-center gap-2">
              <DrawerTitle>Start a New Session</DrawerTitle>
              <Badge className="ml-2 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">
                <BadgeCheckIcon className="size-3.5" />
                <span className="ml-1">100 credits remaining</span>
              </Badge>
            </div>
            <DrawerDescription>
              Customize your interview flow and begin practicing.
            </DrawerDescription>
          </DrawerHeader>

          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">Session name</p>
            <Input
              value={sessionName}
              onChange={(event) => setSessionName(event.target.value)}
              placeholder="Enter the session name"
            />
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">Prompt</p>
            <Textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Paste the interview prompt here..."
              className="min-h-56 resize-none"
            />
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">File</p>
            <Input
              type="file"
              onChange={(event) => {
                setError(null)
                setFile(event.target.files?.[0] ?? null)
              }}
            />
            {file ? (
              <p className="text-xs text-muted-foreground">{file.name}</p>
            ) : null}
          </div>
          {
      stateOfFile === "pending"
      ? "....."
      : stateOfFile === "processing"
      ? "Processing..."
      : stateOfFile === "completed"
      ? "Done ✅"
      : stateOfFile === "failed"
      ? "Failed ❌"
      : "Unknown"
  }

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <DrawerFooter className="px-0">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Submit"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}
