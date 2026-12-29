import assert from 'node:assert/strict'
import { test } from 'node:test'
import { answers, handoff, questions, race, requests } from '../src/lib/figures/requests.js'

test('the race uses the published 1.1.1 medians', () => {
  assert.match(race.describe(100), /finishes 100, .* 120 from Python, 325 from async Rust and 350 from blocking Rust\./)
})

test('the hand-off figure uses the measured time per request', () => {
  assert.match(handoff.describe(100), /version 1\.0 has finished 2 and version 1\.1\.2 has finished 7\./)
})

test('only requests that Rust would get wrong go through Python', () => {
  assert.deepEqual(requests.map(([, road]) => road), ['Rust', 'Rust', 'Python', 'Rust', 'Python', 'Rust'])
})

test('one answer differs, and every answer matches once it is fixed', () => {
  assert.equal(questions.filter(([, original, mine]) => original !== mine).length, 1)
  const read = value => {
    const seen = []
    answers.create(38)((x, y, text) => seen.push(text), value)
    return seen.join(' ')
  }
  assert.match(read(questions.length), /5 of 6 the same/)
  assert.match(read(questions.length + 1), /6 of 6 the same/)
})
