import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '.env.local') })

import { Inngest } from "inngest"

const eventKey = process.env.INNGEST_EVENT_KEY?.trim()
const signingKey = process.env.INNGEST_SIGNING_KEY?.trim()

console.log('[Inngest Client] Initializing with:')
console.log('[Inngest Client] Event Key Present:', !!eventKey)
console.log('[Inngest Client] Event Key Length:', eventKey?.length || 0)
console.log('[Inngest Client] Signing Key Present:', !!signingKey)
console.log('[Inngest Client] Signing Key Length:', signingKey?.length || 0)

export const inngest = new Inngest({
  id: "preplyt",
  name: "Preplyt App",
  eventKey,
  signingKey,
})
