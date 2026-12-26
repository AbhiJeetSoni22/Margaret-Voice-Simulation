import {useEffect,useRef,useState} from 'react'

interface Recognition {
  start():void
  stop():void
  abort():void
  lang:string
  onresult:(event:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void
  onerror:(event:{error:string})=>void
  onend:()=>void
}
type Browser = Window & {
  SpeechRecognition?:new()=>Recognition
  webkitSpeechRecognition?:new()=>Recognition
}

export function useVoice(edit:(text:string)=>void){
  const browser = window as Browser
  const Recognizer = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
  const synth = window.speechSynthesis
  const available = !!synth && !!window.SpeechSynthesisUtterance
  const mic = useRef<Recognition|null>(null)
  const output = useRef<SpeechSynthesisUtterance|null>(null)
  const [muted,setMuted] = useState(false)
  const [status,setStatus] = useState('Ready')
  const [warning,setWarning] = useState('')

  function cancel(next='Paused'){
    if(output.current){
      output.current=null
      synth.cancel()
    }
    setStatus(next)
  }

  function reset(){
    const active=mic.current
    mic.current=null
    active?.abort()
    cancel('Ready')
    setWarning('')
  }

  useEffect(()=>()=>reset(),[])

  function speak(text:string){
    cancel('Ready')
    if(muted || !available || mic.current) return
    setWarning('')
    try {
      const line=new window.SpeechSynthesisUtterance(text)
      line.lang='en-GB'
      line.voice=synth.getVoices().find(v=>v.lang==='en-GB') ?? synth.getVoices().find(v=>v.lang.startsWith('en')) ?? null
      output.current=line
      function finish(failed:boolean){
        if(output.current!==line) return
        output.current=null
        setStatus('Ready')
        if(failed) setWarning('Playback unavailable. Read Margaret’s reply above.')
      }
      line.onend=()=>finish(false)
      line.onerror=()=>finish(true)
      setStatus('Speaking')
      synth.speak(line)
    } catch {
      cancel('Ready')
      setWarning('Playback unavailable. Read Margaret’s reply above.')
    }
  }

  function listen(draft:string){
    if(!Recognizer) return
    if(mic.current){
      mic.current.stop()
      return
    }
    cancel('Listening')
    setWarning('')
    try {
      const active=new Recognizer()
      mic.current=active
      active.lang='en-GB'
      let transcript=''
      active.onresult=event=>{
        if(mic.current!==active) return
        transcript=Array.from(event.results,r=>r[0].transcript).join(' ').trim()
        if(transcript) edit([draft.trim(),transcript].filter(Boolean).join(' '))
      }
      active.onerror=event=>{
        if(mic.current!==active) return
        mic.current=null
        setStatus('Ready')
        setWarning(['not-allowed','service-not-allowed'].includes(event.error)
          ? 'Microphone access denied. Allow access in site settings or type your reply.'
          : 'Speech recognition failed. Try again or type your reply.')
      }
      active.onend=()=>{
        if(mic.current!==active) return
        mic.current=null
        setStatus(transcript?'Transcript Ready':'Ready')
        if(!transcript) setWarning('No speech detected. Try again or type.')
      }
      active.start()
    } catch {
      mic.current=null
      setStatus('Ready')
      setWarning('Microphone unavailable. Check permissions or type your reply.')
    }
  }

  function toggleMute(){
    if(!muted && output.current) cancel()
    setMuted(!muted)
  }

  return {status,warning,muted,toggleMute,reset,speak,cancel,listen,
    listening:status==='Listening',supported:!!Recognizer,available}
}
