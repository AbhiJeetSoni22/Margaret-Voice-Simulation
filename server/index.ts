import express from 'express'
import {randomUUID} from 'node:crypto'
import {mock} from './mock'
import {gemini, respond} from './gemini'
import {loadEnvFile} from 'node:process'
import {existsSync} from 'node:fs'
import {classifier,safety} from './safety'

if (existsSync('.env')) loadEnvFile('.env')
const ai = process.env.AI_PROVIDER === 'gemini' ? gemini(process.env.GEMINI_API_KEY) : mock
const classify = ai===mock ? undefined : classifier(process.env.GEMINI_API_KEY)
const pending = new Set<string>()

export const app = express()
const sessions = new Map<string, string[]>()
app.use(express.json({limit:'8kb'}))
app.post('/api/sessions', (_, res) => {
  const id = randomUUID()
  sessions.set(id, [])
  setTimeout(() => sessions.delete(id), 1800000).unref()
  res.json({id})
})
app.post('/api/turns', async (req,res) => {
  const history = sessions.get(req.body?.id)
  const message = req.body?.message
  if (!history) return res.sendStatus(404)
  if (typeof message !== 'string' || !message.trim() || message.length > 500) return res.sendStatus(400)
  const id = req.body.id
  if (pending.has(id)) return res.sendStatus(409)
  pending.add(id)
  try {
    const outcome=await safety(message,history,classify)
    if(outcome==='unavailable'){
      return res.status(503).json({error:'safety_unavailable'})
    }
    if(outcome!=='clear'){
      sessions.delete(id)
      return res.json({exit:outcome})
    }
    if (!sessions.has(id)) return res.sendStatus(404)
    if (history.length >= 100) return res.sendStatus(409)
    const result = await respond(ai,message,history)
    if (!sessions.has(id)) return res.sendStatus(404)
    history.push(message,result.reply)
    res.json(result)
  } finally {
    pending.delete(id)
  }
})
app.delete('/api/sessions/:id', (req,res) => {
  sessions.delete(req.params.id)
  res.sendStatus(204)
})
