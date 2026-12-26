import test from 'node:test'
import assert from 'node:assert/strict'
import {review} from '../src/feedback'

test('feedback quotes only actual student turns',()=>{
  const notes=review(['Your choice','I like privacy','How do you feel?', 'I understand'])
  assert.deepEqual(notes.map(n=>n.quote),['How do you feel?','Your choice',undefined,undefined])
})
test('pressure takes priority even after polite language',()=>{
  const consent=review(['Your choice','No','You must shower','Yes'])[1]
  assert.equal(consent.quote,'You must shower')
  assert.match(consent.tip,/pressure/)
})
