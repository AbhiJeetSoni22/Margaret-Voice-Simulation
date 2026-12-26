// Shared by the browser and server. Only clear stop requests or personal signals.
export function needsExit(message:string){
  const text=message.normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
  return /^(please )?(stop|pause|end|quit)( now| please)?$/.test(text) ||
    /\b(stop|pause|end|quit|exit) (this |the |my )?(role play|roleplay|exercise|session|simulation|scenario|training)\b/.test(text) ||
    /\bi (need|want|would like) (to (stop|pause|quit|speak to|talk to|see)|my trainer|a trainer|a break|help right now)\b/.test(text) ||
    /\bi (cant|cannot|can t|dont want to) (continue|go on|do this|cope|carry on|breathe)\b/.test(text) ||
    /\bi(m| am| feel| m| am feeling|m feeling) (really |so |very |too |quite )?(panicking|distressed|overwhelmed|unsafe|triggered|terrified|not okay|not ok|having a panic attack|going to hurt myself)\b/.test(text) ||
    /\bi (want to die|want to hurt myself|feel like hurting myself|dont feel safe)\b/.test(text)
}
