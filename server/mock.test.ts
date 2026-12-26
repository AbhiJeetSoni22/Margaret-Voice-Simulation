import test from 'node:test'
import assert from 'node:assert/strict'
import {mock} from './mock'

test('pressure overrides a comfort offer',async ()=>{
  assert.match(await mock.reply('You must shower now with a warm towel',[]), /please stop/)
})
test('accepts postponement',async ()=>{
  assert.match(await mock.reply('Would later suit you?',[]), /prefer later/)
})
