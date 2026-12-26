import test from 'node:test'
import assert from 'node:assert/strict'
import {JSDOM} from 'jsdom'
import {act} from 'react'
import {App} from './main'

const {window}=new JSDOM('<div id="root"></div>')
Object.assign(globalThis,{window,document:window.document,IS_REACT_ACT_ENVIRONMENT:true})
const {createRoot}=await import('react-dom/client')
const root=createRoot(document.getElementById('root')!)
const button=(name:string)=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent?.includes(name))!
const click=async(name:string)=>{await act(async()=>{button(name).click()})}
const input=()=>document.querySelector('input')!
const status=()=>document.querySelector('[role=status]')?.textContent
let active:Mic
class Mic {
  start(){ active=this }
  stop(){this.onend()}
  abort(){aborted++}
  onend!:()=>void
  onerror!:(e:{error:string})=>void
  onresult!:(e:{results:{transcript:string}[][]})=>void
}
class Line {
  constructor(public text:string){}
  onend!:()=>void
}
const spoken:Line[]=[]
let cancellations=0
let aborted=0
const messages:string[]=[]
Object.assign(window,{
  SpeechSynthesisUtterance:Line,
  speechSynthesis:{
    getVoices:()=>[],
    speak:(line:Line)=>spoken.push(line),
    cancel:()=>cancellations++
  }
})
globalThis.fetch=async(url,options)=>{
  if(options?.method==='DELETE') return new Response(null,{status:204})
  if(url==='/api/sessions') return Response.json({id:'session'})
  assert.equal(url,'/api/turns')
  const body=JSON.parse(String(options?.body))
  assert.equal(body.id,'session')
  messages.push(body.message)
  return Response.json({reply:'I prefer later.'})
}

test('unsupported recognition leaves text entry available',async()=>{
  await act(async()=>root.render(<App/>))
  await click('Begin')
  assert.match(document.body.textContent!,/recognition unavailable/)
  assert.equal(input().disabled,false)
  assert.equal(button('Send').disabled,true)
})

test('prefixed recognition handles denial and empty speech',async()=>{
  Object.assign(window,{webkitSpeechRecognition:Mic})
  await act(async()=>root.render(<App/>))
  await click('Use microphone')
  assert.equal(status(),'Listening')
  await act(async()=>active.onerror({error:'not-allowed'}))
  assert.match(document.body.textContent!,/access denied/)
  await click('Use microphone')
  await click('Stop listening')
  assert.equal(button('Send').disabled,true)
})

test('standard recognition supports review, editing and one submission',async()=>{
  Object.assign(window,{SpeechRecognition:Mic,webkitSpeechRecognition:undefined})
  await act(async()=>root.render(<App/>))
  await click('Use microphone')
  await act(async()=>{
    active.onresult({results:[[{transcript:'  Warm  '}]]})
    active.onend()
  })
  assert.equal(status(),'Transcript Ready')
  assert.equal(input().value,'Warm')
  assert.equal(messages.length,0)
  await act(async()=>{
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value')!.set!.call(input(),'Warm towel?')
    input().dispatchEvent(new window.Event('input',{bubbles:true}))
  })
  await act(async()=>{
    button('Send').click()
    button('Send').click()
  })
  assert.deepEqual(messages,['Warm towel?'])
  assert.equal(spoken[0].text,'I prefer later.')
  assert.equal(status(),'Speaking')
})

test('replay replaces speech, mute cancels, microphone interrupts and ignores late events',async()=>{
  await click('Replay')
  assert.equal(cancellations,1)
  await click('Mute')
  assert.equal(cancellations,2)
  assert.equal(button('Replay').disabled,true)
  await click('Unmute')
  await click('Replay')
  await click('Use microphone')
  assert.equal(cancellations,3)
  await act(async()=>spoken.at(-1)!.onend())
  assert.equal(status(),'Listening')
  await click('Stop listening')
  await click('Replay')
  await click('Stop speech')
  assert.equal(status(),'Paused')
  assert.equal(cancellations,4)
})

test('spoken distress aborts recognition and ignores late transcripts',async()=>{
  await click('Use microphone')
  await act(async()=>active.onresult({results:[[{transcript:'I need my trainer'}]]}))
  assert.equal(aborted,1)
  await act(async()=>active.onend())
  assert.match(document.body.textContent!,/speak with your trainer/)
  assert.equal(document.querySelector('input'),null)
  assert.equal(messages.length,1)
})

test('manual exit cancels audio and removes replay',async()=>{
  await click('Return')
  await click('Begin')
  await click('Replay')
  await click('Stop simulation')
  assert.equal(cancellations,5)
  assert.equal(button('Replay'),undefined)
})

test('late roleplay response after exit cannot restart playback',async()=>{
  await click('Return')
  await click('Begin')
  await click('Use microphone')
  await act(async()=>{
    active.onresult({results:[[{transcript:'Warm towel?'}]]})
    active.onend()
  })
  const before=spoken.length
  let complete!:(response:Response)=>void
  globalThis.fetch=async(_,options)=>options?.method==='DELETE'
    ? new Response(null,{status:204})
    : new Promise<Response>(resolve=>{complete=resolve})
  await click('Send')
  await click('Stop simulation')
  await act(async()=>complete(Response.json({reply:'Late reply'})))
  assert.equal(spoken.length,before)
  assert.match(document.body.textContent!,/Simulation stopped/)
})
