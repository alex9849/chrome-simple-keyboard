// node --test test/
import test from 'node:test'
import assert from 'node:assert/strict'
import { languageLayouts, resolveLanguage, buildLayout } from '../content/keyboard/layouts.js'

const FUNCTION_KEY = /^\{.+\}$/
const ASCII = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i))
const contexts = ['text', 'email', 'url']
const tokens = row => row.split(' ')

function layers (name, context) {
  const switchKey = languageLayouts[name].latin === false
  const built = buildLayout(name, context, switchKey)
  // A non-Latin language reaches the English letters through its switch key
  const other = switchKey ? [buildLayout('english', context, true)] : []
  return [built, ...other]
}

for (const name of Object.keys(languageLayouts)) {
  for (const context of contexts) {
    test(`${name} (${context}) covers all printable ASCII`, () => {
      const typeable = new Set()
      for (const built of layers(name, context)) {
        for (const rows of Object.values(built.layout)) {
          rows.flatMap(tokens).filter(key => !FUNCTION_KEY.test(key)).forEach(key => typeable.add(key))
        }
        Object.values(built.longPress).flat().forEach(option => typeable.add(option))
      }
      assert.deepEqual(ASCII.filter(c => !typeable.has(c)), [])
    })

    test(`${name} (${context}) has no duplicate keys in a row and rows of equal width`, () => {
      const built = buildLayout(name, context, languageLayouts[name].latin === false)
      for (const [layerName, rows] of Object.entries(built.layout)) {
        const widths = layerName.startsWith('symbols') ? built.symbolWidths : built.widths
        const rowWidths = rows.map(row => {
          const keys = tokens(row)
          const characters = keys.filter(key => !FUNCTION_KEY.test(key))
          assert.equal(new Set(characters).size, characters.length, `${layerName}: ${row}`)
          for (const key of keys.filter(key => FUNCTION_KEY.test(key))) {
            assert.ok(widths[key] > 0, `${layerName}: width of ${key}`)
          }
          return keys.reduce((sum, key) => sum + (widths[key] ?? 1), 0)
        })
        rowWidths.forEach(width => assert.ok(Math.abs(width - rowWidths[0]) < 1e-9, `${layerName}: ${rowWidths}`))
      }
    })
  }

  test(`${name} letters are unique and long-press options are sound`, () => {
    const built = buildLayout(name)
    const letters = built.layout.default.slice(0, 3).flatMap(tokens).filter(key => !FUNCTION_KEY.test(key))
    assert.equal(new Set(letters).size, letters.length)
    for (const [key, options] of Object.entries(built.longPress)) {
      assert.equal(new Set(options).size, options.length, key)
      assert.ok(!options.includes(key), key)
    }
    // the shift layer has the same keys in capitals
    assert.equal(built.layout.shift.length, built.layout.default.length)
    assert.ok(languageLayouts[name].label)
  })
}

test('saved languages keep working, unknown ones fall back to English', () => {
  for (const name of ['english', 'german', 'french', 'spanish', 'italian', 'russian', 'swedish', 'norwegian', 'polish',
    'international', 'danish', 'dutch', 'portuguese']) {
    assert.equal(resolveLanguage(name), name)
  }
  assert.equal(resolveLanguage('brazilian'), 'portuguese')
  for (const name of ['arabic', 'chinese', 'japanese', 'turkish', undefined, null, '', 'toString', '__proto__']) {
    assert.equal(resolveLanguage(name), 'english')
  }
})

test('tablet layouts: German, Danish, Norwegian, French', () => {
  assert.deepEqual(buildLayout('german').layout.default.slice(0, 3), [
    'q w e r t z u i o p ü {bksp}', 'a s d f g h j k l ö ä {enter}', '{shift} y x c v b n m , . {shift}'])
  assert.equal(buildLayout('danish').layout.default[1], 'a s d f g h j k l æ ø {enter}')
  assert.equal(buildLayout('norwegian').layout.default[1], 'a s d f g h j k l ø æ {enter}')
  assert.equal(buildLayout('french').layout.default[2], "{shift} w x c v b n ' , . {shift}")
  assert.equal(buildLayout('english').layout.default[1], '{indent} a s d f g h j k l {enter}')
  assert.equal(buildLayout('german', 'email').layout.default[3], '{numbers} @ {space} . {numbers} {downkeyboard}')
  assert.equal(buildLayout('german', 'url').layout.default[3], '{numbers} / {space} .com {numbers} {downkeyboard}')
  assert.deepEqual(buildLayout('german').longPress.q, ['1'])
  assert.deepEqual(buildLayout('german').longPress.s.slice(0, 2), ['#', 'ß'])
  assert.deepEqual(buildLayout('russian').longPress['е'], ['5', 'ё'])
  // Portuguese: R$ on ?123, € on the =\< layer and as the hint on d
  assert.equal(buildLayout('portuguese').layout.symbols[1], '@ # R$ % & * - + ( ) {enter}')
  assert.ok(buildLayout('portuguese').layout.symbols2[1].split(' ').includes('€'))
  assert.equal(buildLayout('portuguese').longPress.d[0], '€')
})
