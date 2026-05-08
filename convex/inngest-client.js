import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import { Inngest } from "inngest"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '../.env.local') })

const eventKey = process.env.INNGEST_EVENT_KEY?.trim()
const signingKey = process.env.INNGEST_SIGNING_KEY?.trim()

console.log('[Inngest Server Client] Initializing with:')
console.log('[Inngest Server Client] Event Key Present:', !!eventKey)
console.log('[Inngest Server Client] Signing Key Present:', !!signingKey)

export const inngest = new Inngest({
  id: "preplyt",
  name: "Preplyt App",
  eventKey,
  signingKey,
})
