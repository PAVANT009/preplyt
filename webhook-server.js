import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '.env.local') })

import express from 'express'
import { ConvexHttpClient } from 'convex/browser'
import { StreamClient } from '@stream-io/node-sdk'
import { inngest } from './convex/inngest-client.js'
import { processTranscriptionDirect } from './src/inngest/functions.js'

const app = express()
const PORT = 3000

// Middleware
app.use(express.text({ type: 'application/json' }))
app.use(express.json())

const getConvexClient = () => {
  const convexUrl = process.env.VITE_CONVEX_URL
  if (!convexUrl) throw new Error('VITE_CONVEX_URL not configured')
  return new ConvexHttpClient(convexUrl.trim())
}

const getStreamClient = () => {
  const apiKey = process.env.STREAM_API_KEY
  const apiSecret = process.env.STREAM_API_SECRET
  if (!apiKey || !apiSecret) throw new Error('Stream credentials not configured')
  return new StreamClient(apiKey.trim(), apiSecret.trim())
}

// Health check for Inngest
app.get('/', (req, res) => {
  res.set('ngrok-skip-browser-warning', 'true')
  res.status(200).json({ status: 'ok' })
})

app.post('/api/webhook', async (req, res) => {
  console.log('[WEBHOOK SERVER] Request received on /api/webhook')
  
  const signature = req.headers['x-signature']?.toString()?.trim()
  if (!signature) {
    console.log('[WEBHOOK SERVER] Missing signature')
    return res.status(400).json({ error: 'Missing signature' })
  }

  const body = req.body
  console.log('[WEBHOOK SERVER] Body length:', body.length)

  try {
    const streamClient = getStreamClient()
    
    if (!streamClient.verifyWebhook(body, signature)) {
      console.log('[WEBHOOK SERVER] Invalid signature')
      return res.status(401).json({ error: 'Invalid signature' })
    }

    console.log('[WEBHOOK SERVER] Signature verified')

    const payload = JSON.parse(body)
    console.log('[WEBHOOK SERVER] Event type:', payload.type)
    console.log('[WEBHOOK SERVER] Call CID:', payload.call_cid)

    const convex = getConvexClient()
    const callCid = payload.call_cid

    if (payload.type === 'call.recording_ready' && callCid) {
      console.log('[WEBHOOK SERVER] Processing recording_ready')
      const recordingUrl = payload.call_recording?.url
      const recordingFilename = payload.call_recording?.filename

      if (recordingUrl) {
        console.log('[WEBHOOK SERVER] Saving recording to Convex:', recordingUrl)
        await convex.mutation('tasks:updateSessionRecording', {
          callCid,
          status: 'ready',
          url: recordingUrl,
          filename: recordingFilename,
        })
        console.log('[WEBHOOK SERVER] Recording saved successfully')
        
        // Trigger Inngest event
        console.log('[WEBHOOK SERVER] Triggering Inngest recording.ready event')
        try {
          const result = await inngest.send({
            name: 'recording.ready',
            data: {
              callCid,
              recordingUrl,
              filename: recordingFilename,
            },
          })
          console.log('[WEBHOOK SERVER] Inngest event sent successfully:', result)
        } catch (inngestError) {
          console.error('[WEBHOOK SERVER] Error sending Inngest recording event:', inngestError)
        }
      }
    }

    if (payload.type === 'call.transcription_ready' && callCid) {
      console.log('[WEBHOOK SERVER] Processing transcription_ready')
      console.log('[WEBHOOK SERVER] Transcription payload:', JSON.stringify(payload.call_transcription, null, 2))
      const transcriptionUrl = payload.call_transcription?.url
      const transcriptionFilename = payload.call_transcription?.filename

      if (transcriptionUrl) {
        console.log('[WEBHOOK SERVER] Saving transcript to Convex:', transcriptionUrl)
        await convex.mutation('tasks:updateSessionTranscript', {
          callCid,
          status: 'ready',
          url: transcriptionUrl,
          filename: transcriptionFilename,
          text: 'Transcription available',
        })
        console.log('[WEBHOOK SERVER] Transcript saved successfully')
        
        // Trigger Inngest event
        console.log('[WEBHOOK SERVER] Triggering Inngest transcription.ready event')
        try {
          const result = await inngest.send({
            name: 'transcription.ready',
            data: {
              callCid,
              transcriptionUrl,
              filename: transcriptionFilename,
            },
          })
          console.log('[WEBHOOK SERVER] Inngest event sent successfully:', result)
          
          // Also call the function directly for immediate execution
          console.log('[WEBHOOK SERVER] Executing transcription processing directly')
          setTimeout(async () => {
            try {
              await processTranscriptionDirect(callCid, transcriptionUrl)
            } catch (err) {
              console.error('[WEBHOOK SERVER] Error processing transcription:', err)
            }
          }, 100)
        } catch (inngestError) {
          console.error('[WEBHOOK SERVER] Error sending Inngest transcription event:', inngestError)
        }
      } else {
        console.log('[WEBHOOK SERVER] No transcription URL found in payload')
      }
    }

    console.log('[WEBHOOK SERVER] Webhook processed successfully')
    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error('[WEBHOOK SERVER] Error processing webhook:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

app.post('/api/webhook/test', async (req, res) => {
  console.log('[WEBHOOK SERVER] Test webhook triggered')
  
  try {
    const convex = getConvexClient()
    const testCallCid = 'default:test-call-' + Date.now()
    
    console.log('[WEBHOOK SERVER] Saving test recording to Convex')
    await convex.mutation(api.tasks.updateSessionRecording, {
      callCid: testCallCid,
      status: 'ready',
      url: 'https://example.com/test-recording.mp4',
      filename: 'test-recording.mp4',
    })
    
    console.log('[WEBHOOK SERVER] Saving test transcript to Convex')
    await convex.mutation(api.tasks.updateSessionTranscript, {
      callCid: testCallCid,
      status: 'ready',
      url: 'https://example.com/test-transcript.srt',
      filename: 'test-transcript.srt',
      text: 'Test transcription',
    })
    
    console.log('[WEBHOOK SERVER] Test webhook processed successfully')
    return res.status(200).json({ ok: true, callCid: testCallCid })
  } catch (error) {
    console.error('[WEBHOOK SERVER] Error processing test webhook:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
})

app.listen(PORT, () => {
  console.log(`[WEBHOOK SERVER] Listening on http://localhost:${PORT}`)
  console.log(`[WEBHOOK SERVER] Webhook endpoint: http://localhost:${PORT}/api/webhook`)
})
