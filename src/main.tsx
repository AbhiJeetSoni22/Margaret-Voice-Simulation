import {useEffect,useRef,useState} from 'react'
import {useVoice} from './voice'
import {needsExit} from './distress'
import {review} from './feedback'

export function App(){
  const locked=useRef(false)
  const [waiting,setWaiting]=useState(false)
  const [id,setId] = useState('')
  const [turns,setTurns] = useState<string[]>([])
  const [draft,setDraft] = useState('')
  const [exit,setExit]=useState('')
  const [summary,setSummary]=useState<string[]>([])
  const voice=useVoice(text=>{
    if(needsExit(text)) leave()
    else setDraft(text)
  })
  const log=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(log.current) log.current.scrollTop=log.current.scrollHeight
  },[turns])
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  useEffect(()=>{
    const heading=document.querySelector('h1')
    if(heading){
      heading.tabIndex=-1
      heading.focus()
    }
  },[id,exit,summary])
  const revision = useRef(0)

  function leave(reason='support'){
    stop()
    setExit(reason)
  }

  function stop(){
    voice.reset()
    revision.current++
    setNotice('')
    if(id) void fetch('/api/sessions/'+id,{method:'DELETE'}).catch(()=>{})
    setId('')
    setDraft('')
    setTurns([])
    setError('')
  }

  async function submit(){
    if(id && needsExit(draft)) return leave()
    if(locked.current || voice.listening || (id && (!draft.trim() || draft.length>500))) return
    locked.current=true
    voice.cancel('Ready')
    const timer=setTimeout(()=>setWaiting(true),300)
    const current = revision.current
    setBusy(true)
    setError('')
    try {
      const response = await fetch(id ? '/api/turns' : '/api/sessions',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({id,message:draft.trim()})
      })
      if(current!==revision.current) return
      if(id && response.status===503){
        setError('Safety check unavailable. Your message is still here. Press Send to retry or Stop simulation to leave.')
        return
      }
      if(!response.ok) throw Error()
      const data = await response.json()
      if(id){
        if(current!==revision.current) return
        if(data.exit) return leave(data.exit)
        setTurns([...turns,draft.trim(),data.reply])
        setDraft('')
        voice.speak(data.reply)
        setNotice(data.fallback ? 'Scripted reply ('+data.fallback+'). Gemini will retry on your next message.' : data.provider==='mock'?'Scripted practice':'')
      } else setId(data.id)
    } catch {
      if(current===revision.current){
        if(id) leave('unavailable')
        else setError('Connection failed. Retry or start a new session.')
      }
    } finally {
      clearTimeout(timer)
      setWaiting(false)
      locked.current=false
      setBusy(false)
    }
  }

  if(summary.length) return <main className="max-w-3xl mx-auto p-6 my-8">
    <h1 className="text-4xl font-semibold text-teal-900">Practice feedback</h1>
    <p className="my-4">{summary.length/2} student messages · Margaret declined the shower. Respecting her decision is a successful outcome.</p>
    <p className="mb-5 text-sm">These prompts use phrase matching. Check each example in context with your trainer.</p>
    {review(summary).map(({title,quote,tip})=>
      <section key={title} className="bg-white border border-slate-200 rounded-2xl p-5 mb-4">
        <h2 className="font-bold text-teal-900">{title}</h2>
        {quote ? <blockquote className="my-3 border-l-4 border-teal-600 pl-3 break-words">You said “{quote}”</blockquote>
          : <p className="text-sm text-slate-600 my-2">No matching phrase found.</p>}
        <p>{tip}</p>
      </section>)}
    <details className="mb-6"><summary className="cursor-pointer font-semibold">Review conversation</summary>
      {["I don't fancy a shower this morning.",...summary].map((line,i)=>
        <p key={i} className="my-2 break-words"><strong>{i%2?'You':'Margaret'} </strong>{line}</p>)}
    </details>
    <button className="primary" onClick={()=>setSummary([])}>Return to briefing</button>
  </main>

  if(exit) return <main className="max-w-xl mx-auto p-8 mt-12 bg-white rounded-3xl">
    <div role="alert">
      <h1 className="text-3xl font-semibold text-teal-900 mb-4">Simulation stopped</h1>
      {exit==='unavailable' && <p>The safety check or session connection was unavailable.</p>}
      <p className="my-4">Take a break. Please speak with your trainer before continuing. You can ask them to stay with you. This app does not contact them automatically.</p>
    </div>
    <button className="primary" onClick={()=>setExit('')}>Return to briefing</button>
  </main>

  return <>
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-5xl mx-auto flex items-center justify-between p-5">
        <strong className="text-lg flex items-center gap-3"><span className="rounded-xl bg-teal-800 text-white px-3 py-1 text-2xl">+</span> Care Practice</strong>
        {id ? <button className="text-red-800" onClick={()=>leave()}>Stop simulation</button> : 'Clinical skills'}
      </div>
    </header>
    <main className="max-w-5xl mx-auto px-5 py-12">
      <p className="uppercase tracking-widest text-xs font-bold text-teal-800 mb-4">{id?'Conversation practice':'Scenario briefing'}</p>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mb-8">{id?'Talking with Margaret':'Supporting personal care'}</h1>
      <div className="grid md:grid-cols-[30%_1fr] gap-6">
        <aside className="rounded-3xl bg-teal-900 text-white p-7">
          <div className="rounded-full bg-teal-100 text-teal-900 text-4xl font-serif grid place-items-center size-20">M</div>
          <h2 className="mt-5 text-3xl font-serif">Margaret</h2>
          <p className="text-teal-100">82 years old · Fictional resident</p>
          <hr className="my-6 border-teal-700"/>
          Margaret has mild memory loss. This morning she feels reluctant to take a shower.
        </aside>
        <section className="min-w-0 bg-white rounded-3xl border border-slate-200 p-4 sm:p-7 shadow-sm">
          {id ? <>
            <div ref={log} tabIndex={0} role="log" aria-label="Conversation transcript" className="space-y-4 max-h-[42vh] overflow-auto">
              {["I don't fancy a shower this morning.",...turns].map((line,i)=>
                <div key={i} className={'rounded-xl p-4 max-w-[90%] break-words '+(i%2?'ml-auto bg-slate-100':'bg-teal-50')}>
                  <strong className="block text-sm">{i%2?'You':'Margaret'}</strong>{line}
                </div>)}
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-5 text-sm text-teal-900">
              <strong role="status" className="mr-auto">{busy?(waiting?'Processing message':'Sending'):voice.status}</strong>
              {voice.available && <>
                <button disabled={busy||voice.listening||voice.muted} onClick={()=>voice.speak(turns.at(-1)??"I don't fancy a shower this morning.")}>Replay</button>
                {voice.status==='Speaking' && <button onClick={()=>voice.cancel()}>Stop speech</button>}
                <button onClick={voice.toggleMute}>{voice.muted?'Unmute':'Mute'}</button>
              </>}
            </div>
            <p className="text-sm text-slate-600">{notice} {voice.warning}
              {!voice.available && ' Voice playback unavailable. Read the transcript.'}
              {!voice.supported && ' Speech recognition unavailable. Type your message.'}
            </p>
            {voice.supported && <>
              <button className="primary mt-4 w-full" aria-pressed={voice.listening} disabled={busy} onClick={()=>voice.listen(draft)}>
                {voice.listening?'Stop listening':'Use microphone'}
              </button>
              <p className="mt-2 text-xs text-slate-600">Press once to talk and again to finish. Clear stop or distress phrases can end practice before sending. Your browser provider may process audio remotely. This app saves no recordings.</p>
            </>}
            <form className="flex gap-2 mt-6" onSubmit={e=>{e.preventDefault();if(!busy && draft.trim()) void submit()}}>
              <input className="min-w-0 flex-1 border border-slate-300 rounded-xl px-3" aria-label="Your message" placeholder="Type or edit…" value={draft} disabled={busy||voice.listening} onChange={e=>setDraft(e.target.value)}/>
              <button className="primary" disabled={busy||voice.listening||!draft.trim()||draft.length>500}>Send</button>
            </form>
            {draft.length>500 && <p role="alert">Shorten your message to 500 characters.</p>}
            <div className="flex flex-wrap gap-4 justify-between mt-5 text-teal-800">
              <button onClick={stop}>Back to briefing</button>
              {turns.length>0 && <button className="rounded-xl bg-teal-50 px-4 hover:bg-teal-100" disabled={busy||voice.listening||!!draft.trim()}
                onClick={()=>{setSummary(turns);stop()}}>Finish &amp; review →</button>}
            </div>
            {!!turns.length && !!draft.trim() && <p className="text-sm text-slate-600">Send or clear your draft to finish and review.</p>}
          </> : <>
            <h2 className="text-2xl font-semibold">Your role</h2>
            <p className="mt-3">You’re helping Margaret with her morning routine. Find out what matters to her and let her decide how to proceed.</p>
            <ul className="list-disc pl-5 my-5 space-y-2 marker:text-teal-700">
              <li>Introduce yourself and ask permission to talk.</li>
              <li>Listen to her concerns and offer choices.</li>
              <li>Protect her privacy and respect a refusal.</li>
            </ul>
            <p className="text-sm text-slate-600 mb-5">Use fictional details only. In Gemini mode, Google processes the conversation. Scripted replies are available as backup. If you feel distressed, stop and speak with your trainer.</p>
            <button className="primary" disabled={busy} onClick={submit}>Begin simulation →</button>
          </>}
          {error && <p role="alert">{error}</p>}
        </section>
      </div>
    </main>
  </>
}
