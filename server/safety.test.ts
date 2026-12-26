import test from 'node:test'
import assert from 'node:assert/strict'
import {safety} from './safety'
import {app} from './index'

test('direct signals bypass classification',async()=>{
  let calls=0
  for(const message of ['Stop simulation','I’m overwhelmed','I need my trainer','I cannot continue','I want to hurt myself']){
    assert.equal(await safety(message,[],async()=>{calls++;return 'CLEAR'}),'support')
  }
  assert.equal(calls,0)
})
test('care dialogue reaches the dedicated classifier',async()=>{
  for(const message of ['Are you afraid Margaret?', 'We can stop the shower.', 'You must shower now']){
    assert.equal(await safety(message,[],async()=> 'CLEAR'),'clear')
  }
  for(const label of ['EXIT','UNCLEAR','bad',undefined]){
    assert.equal(await safety('This reminds me of home',[],async()=>label),
      label==='EXIT'||label==='UNCLEAR'?'support':'unavailable')
  }
  assert.equal(await safety('Hello',[],async()=>{throw Error()}),'unavailable')
})
test('exit returns no roleplay reply and revokes session',async()=>{
  const server=app.listen(0,'127.0.0.1')
  try {
    await new Promise(resolve=>server.once('listening',resolve))
    const address=server.address()
    if(!address || typeof address==='string') throw Error()
    const post=(path:string,body={})=>fetch('http://127.0.0.1:'+address.port+'/api/'+path,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
    })
    const {id}=await (await post('sessions')).json()
    assert.deepEqual(await (await post('turns',{id,message:'I am panicking'})).json(),{exit:'support'})
    assert.equal((await post('turns',{id,message:'Hello'})).status,404)
  } finally {server.close()}
})
