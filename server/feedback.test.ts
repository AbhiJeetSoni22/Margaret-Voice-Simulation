import test from 'node:test'
import assert from 'node:assert/strict'
import {review} from '../src/feedback'
import {mock} from './mock'

test('reassurance is recognized in feedback and scripted practice',async()=>{
  for(const line of ["You don’t have to shower","You don't have to shower now","You do not have to shower","You dont have to shower"]){
    const consent=review([line,'No'])[1]
    assert.equal(consent.quote,line)
    assert.match(consent.tip,/leaves the decision/)
    assert.doesNotMatch(await mock.reply(line,[]),/please stop/)
  }
})

test('negation does not hide another demand in the same turn',()=>{
  for(const line of ['You have to shower','You don’t have to shower, but you must wash','You have no choice']){
    assert.match(review([line,'No'])[1].tip,/pressure/)
  }
})

test('feedback quotes only actual student turns',()=>{
  const notes=review(['Your choice','I like privacy','How do you feel?', 'I understand'])
  assert.deepEqual(notes.map(n=>n.quote),['How do you feel?','Your choice',undefined,undefined])
})
test('pressure takes priority even after polite language',()=>{
  const consent=review(['Your choice','No','You must shower','Yes'])[1]
  assert.equal(consent.quote,'You must shower')
  assert.match(consent.tip,/pressure/)
})
