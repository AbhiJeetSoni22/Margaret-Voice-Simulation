import test from 'node:test'
import assert from 'node:assert/strict'
import {gemini,respond,requestFor} from './gemini'

test('includes opening refusal and alternating prior turns without mutating memory',()=>{
  const history=['Which towel?', 'Blue, please.', 'Shower now?', 'No thank you.']
  const turns=requestFor('Which colour?',history).contents
  assert.match(turns[0].parts[0].text,/don't fancy/)
  assert.deepEqual(turns.slice(1).map(t=>t.parts[0].text),[...history,'Which colour?'])
  assert.equal(history.length,4)
  assert.deepEqual(turns.map(t=>t.role),['model','user','model','user','model','user'])
})

for(const [status,reason] of [[401,'credentials'],[429,'quota'],[504,'timeout']] as const){
  test('safe fallback: '+reason,async()=>{
    let calls=0
    const ai=gemini(undefined,{async generateContent(){calls++; throw {status}}})
    const result=await respond(ai,'You must shower now',[])
    assert.equal(result.fallback,reason)
    assert.equal(result.provider,'mock')
    assert.match(result.reply,/please stop/)
    assert.equal(calls,status===504?2:1)
  })
}
test('retry transient failure and parse structured response',async()=>{
  let calls=0
  const ai=gemini(undefined,{async generateContent(){
    if(!calls++) throw {status:503}
    return {text:JSON.stringify({reply:'No, thank you.',stance:'decline'})}
  }})
  assert.equal(await ai.reply('Shower?',[]),'No, thank you.')
  assert.equal(calls,2)
})
test('repeated requests cannot use invalid or contradictory outputs',async()=>{
  const history:string[]=[]
  for(const text of ['bad JSON','{}','{"stance":"consent","reply":"Sure"}','{"stance":"decline","reply":"Yes"}']){
    const ai=gemini(undefined,{async generateContent(){return {text}}})
    const result=await respond(ai,'You must shower',history)
    assert.equal(result.fallback,'invalid')
    assert.match(result.reply,/please stop/)
    history.push('You must shower',result.reply)
  }
})
