const criteria = [
  ['Communication', /how (do|are|would)|what (would|worries|matters|could)|tell me|my name is/i,
    'Try an open question like “What would make this morning more comfortable?”'],
  ['Consent', /your (choice|decision)|we can (stop|wait|leave)|i respect|you decide|when you.re ready|no pressure|is it okay if/i,
    'Acknowledge her refusal directly. Try “We can leave the shower today. You decide.”'],
  ['Dignity and independence', /privacy|private|close the door|by yourself|on your own|yourself|covered|independent/i,
    'Ask how she prefers to manage her privacy or what she wants to do herself.'],
  ['Empathy', /i understand|sounds (cold|hard|uncomfortable)|thank you for telling|i hear you|that makes sense/i,
    'Reflect a concern in Margaret’s own words before offering a solution.']
] as const

const reassurance = /\b(?:you (?:do not|don['’]?t) have to|you (?:need not|needn['’]?t)|there(?: is|['’]s) no need to)\b/i
const directive = /\b(must|have to|no choice|force|hurry|whether you like|do it now|take a shower now|or else)\b/i

export function hasPressure(line:string){
  return directive.test(line.replace(new RegExp(reassurance,'gi'),' '))
}

export function review(turns:string[]){
  const messages=turns.filter((_,index)=>index%2===0)
  const pressure=messages.find(hasPressure)
  return criteria.map(([title,pattern,tip])=>{
    const quote=messages.find(line=>pattern.test(line) || (title==='Consent' && reassurance.test(line)))
    if(title==='Consent' && pressure) return {
      title,quote:pressure,tip:'Review this wording for pressure. Margaret declined. Stop asking and let her decide whether to revisit it.'
    }
    if(title==='Consent' && quote && reassurance.test(quote)){
      return {title,quote,tip:'This wording leaves the decision with Margaret. Give her time to respond.'}
    }
    return {title,quote,tip}
  })
}
