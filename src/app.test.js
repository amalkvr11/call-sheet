import { expect, test } from 'vitest'
import { encodeSheet, decodeSheet } from './share'
import { findWarnings } from './warnings'

const sheet = {
  date: '2026-12-20', location: 'Kochi & Aluva #2', callTime: '07:00',
  scenes: [{ id: '1', number: '4', description: 'Chase', time: '09:00', castIds: ['a'] }],
  cast: [{ id: 'a', name: 'Anu', character: 'Maya', callTime: '10:00' }],
}

test('a share link keeps all the data', () => {
  expect(decodeSheet(encodeSheet(sheet))).toEqual(sheet)
})

test('a broken link returns null', () => {
  expect(decodeSheet('not-a-sheet')).toBeNull()
})

test('warns when an actor is called after their scene', () => {
  expect(findWarnings(sheet)).toContain('Anu is called after scene 4 starts.')
})
