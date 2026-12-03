// node --test test/
import test from 'node:test'
import assert from 'node:assert/strict'
import { readableTextColor } from '../content/keyboard/utils.js'

test('readable text on a colour', () => {
  for (const color of ['#fff', '#ffffff', '#FFFF00', '#fddfb1', '#c9eaf5', 'rgb(255, 255, 255)', 'rgba(200,200,200,0.5)', '#9ccc65']) {
    assert.equal(readableTextColor(color), '#000', color)
  }
  for (const color of ['#000', '#000000', '#1a73e8', '#2a7f85', '#85452b', '#616161', 'rgb(0 0 0)', '#30343f80']) {
    assert.equal(readableTextColor(color), '#fff', color)
  }
  for (const color of ['red', 'hsl(0 0% 0%)', '', '#12', 'var(--x)']) {
    assert.equal(readableTextColor(color), null, color)
  }
})
