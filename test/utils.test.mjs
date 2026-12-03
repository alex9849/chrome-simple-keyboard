// node --test test/
import test from 'node:test'
import assert from 'node:assert/strict'
import { readableTextColor, parseColor, luminance, darkLuminance } from '../content/keyboard/utils.js'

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

test('colours with alpha and luminance', () => {
  assert.deepEqual(parseColor('rgba(0, 0, 0, 0)'), [0, 0, 0, 0])
  assert.deepEqual(parseColor('rgb(10 20 30 / 50%)'), [10, 20, 30, 0.5])
  assert.deepEqual(parseColor('#ff000080').map(v => Math.round(v * 100) / 100), [255, 0, 0, 0.5])
  assert.deepEqual(parseColor('#fff'), [255, 255, 255, 1])
  assert.equal(luminance([255, 255, 255]), 1)
  assert.equal(luminance([0, 0, 0]), 0)
  // pages: white, light grey and CocktailPi's card colours are light; dark greys and navy are dark
  for (const color of [[255, 255, 255], [243, 243, 250], [232, 248, 252], [160, 160, 160]]) {
    assert.ok(luminance(color) >= darkLuminance, String(color))
  }
  for (const color of [[0, 0, 0], [18, 18, 18], [27, 27, 47], [26, 35, 126], [100, 100, 100]]) {
    assert.ok(luminance(color) < darkLuminance, String(color))
  }
})
