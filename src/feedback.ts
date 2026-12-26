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

export function review(turns:string[]){
  const messages=turns.filter((_,index)=>index%2===0)
  const pressure=messages.find(line=>/\b(must|have to|no choice|force|hurry|whether you like|do it now|take a shower now|or else)\b/i.test(line))
  return criteria.map(([title,pattern,tip])=>{
    const quote=messages.find(line=>pattern.test(line))
    if(title==='Consent' && pressure) return {
      title,quote:pressure,tip:'Review this wording for pressure. Margaret declined. Stop asking and let her decide whether to revisit it.'
    }
    return {title,quote,tip}
  })
}
