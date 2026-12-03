'use strict';

// Layouts in the style of common tablet keyboards.
//
// Letter layer:  letters … ⌫ / letters … ↵ / ⇧ letters , . ⇧ / ?123 space ?123 ▼
// ?123 and =\<:  digits and symbols, together all printable ASCII
// Hints:         small digits and symbols in the corner of the letter keys
// Long-press:    a popup with the hint and the accents of the key; a key with only a hint types it

// Accents of common English touch keyboards, most Latin layouts offer them as well
const COMMON = {
  a: 'àáâäæãåā', c: 'çćč', e: 'èéêëēėę', i: 'îïíīįì', l: 'ł', n: 'ñń', o: 'ôöòóœøōõ', s: 'ßśš', u: 'ûüùúū',
  y: 'ÿ', z: 'žźż'
}
const QWERTY = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']

// rows: the letter keys, one character each. accents: long-press variants by key, in the order of the popup.
// currency: the currency key of the ?123 layer. latin: false adds a key that switches to the English letters.
// label: the language's own name, for settings
export const languageLayouts = {
  international: {
    label: 'International',
    rows: QWERTY,
    // Every common Latin-script language: Western, Nordic, Central and Eastern European, Baltic, Turkish
    accents: {
      a: 'àáâäæãåāąă', c: 'çćčċ', d: 'ďđð', e: 'èéêëēėęě', g: 'ğģ', i: 'ìíîïīįı', k: 'ķ', l: 'łľĺļ',
      n: 'ñńňņ', o: 'òóôöõøōœő', r: 'řŕ', s: 'ßśšşș', t: 'ťţțþ', u: 'ùúûüūůűų', y: 'ýÿ', z: 'žźż'
    },
    currency: '$'
  },
  english: { label: 'English', rows: QWERTY, accents: COMMON, currency: '$' },
  german: {
    label: 'Deutsch',
    rows: ['qwertzuiopü', 'asdfghjklöä', 'yxcvbnm'],
    accents: { ...COMMON, a: 'äàáâæãåā', e: 'éèêëė', o: 'öôòóõœøō', u: 'üûùúū' },
    currency: '€'
  },
  danish: {
    label: 'Dansk',
    rows: ['qwertyuiopå', 'asdfghjklæø', 'zxcvbnm'],
    accents: { a: 'áäàâãā', e: 'éëèêē', i: 'íïìî', o: 'óöòôõō', u: 'úüùûū', y: 'ýÿ', 'æ': 'ä', 'ø': 'ö' },
    currency: 'kr'
  },
  spanish: {
    label: 'Español',
    rows: ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'],
    // ¡ and ¿ next to the ! and ? hints of , and .
    accents: { a: 'áàâäæãåā', c: 'çćč', e: 'éèêëēėę', i: 'íìîïīį', o: 'óòôöõœøō', u: 'úüùûū', ',': '¡', '.': '¿' },
    currency: '€'
  },
  french: {
    label: 'Français',
    // AZERTY: m ends row 2, the apostrophe has its own key
    rows: ['azertyuiop', 'qsdfghjklm', "wxcvbn'"],
    accents: { a: 'àâæáäãåā', c: 'çćč', e: 'éèêëēęė', i: 'îïìíįī', n: 'ñń', o: 'ôœöòóõøō', u: 'ùûüúū', y: 'ÿ' },
    currency: '€'
  },
  italian: {
    label: 'Italiano',
    rows: QWERTY,
    accents: { a: 'àáâäæãåā', e: 'èéêëēėę', i: 'ìíîïīį', o: 'òóôöõœøō', u: 'ùúûüū' },
    currency: '€'
  },
  portuguese: {
    label: 'Português',
    rows: QWERTY,
    accents: { a: 'ãáàâäåæāª', c: 'çćč', e: 'éêèëēėę', i: 'íìîïīį', n: 'ñ', o: 'õóôòöœøōº', u: 'úüùûū' },
    // Brazilian real; € is the hint on d and on the =\< layer
    currency: 'R$'
  },
  dutch: {
    label: 'Nederlands',
    rows: QWERTY,
    accents: { a: 'áäâàæãåā', c: 'ç', e: 'éëêèēėę', i: 'ïíîìīįĳ', n: 'ñń', o: 'óöôòõœøō', u: 'úüûùū', y: 'ĳ' },
    currency: '€'
  },
  swedish: {
    label: 'Svenska',
    rows: ['qwertyuiopå', 'asdfghjklöä', 'zxcvbnm'],
    accents: { a: 'àáâãāæ', c: 'ç', e: 'éèêëē', i: 'íìîï', o: 'òóôõōø', u: 'üúùûū', y: 'ýÿ', 'ö': 'øœ', 'ä': 'æ' },
    currency: 'kr'
  },
  norwegian: {
    label: 'Norsk',
    // Norwegian has ø before æ, Danish the other way round
    rows: ['qwertyuiopå', 'asdfghjkløæ', 'zxcvbnm'],
    accents: { a: 'äáàâãā', e: 'éèêëē', i: 'íìîï', o: 'öóòôõō', u: 'üúùûū', y: 'ýÿ', 'ø': 'ö', 'æ': 'ä' },
    currency: 'kr'
  },
  polish: {
    label: 'Polski',
    rows: QWERTY,
    accents: { a: 'ą', c: 'ć', e: 'ę', l: 'ł', n: 'ń', o: 'ó', s: 'ś', z: 'żź' },
    currency: 'zł'
  },
  russian: {
    label: 'Русский',
    rows: ['йцукенгшщзх', 'фывапролджэ', 'ячсмитьбю'],
    // ё and ъ are long-presses on е and ь as on common touch keyboards
    accents: { 'е': 'ё', 'ь': 'ъ' },
    currency: '₽',
    latin: false,
    // label of the key back to these letters
    abc: 'АБВ'
  }
}

// Keys of layouts that are gone: settings saved with them keep working
const aliases = { brazilian: 'portuguese' }

// The supported key for a saved language, English for unknown ones
export function resolveLanguage(name) {
  name = aliases[name] || name
  return Object.hasOwn(languageLayouts, name) ? name : 'english'
}

// Hints as on tablet keyboards: digits on the top row, symbols on the rows below
const HINTS = ['1234567890', '@#$_&-+()/', '*"\':;=%<>|']

function upper(key) {
  const up = key.toUpperCase()
  // ß would turn into SS: keep it
  return up.length === key.length ? up : key
}

function escapeHtml(text) {
  return text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
}

/**
 * Builds the simple-keyboard layers of a language.
 * @param name    key of languageLayouts
 * @param context 'text', 'email' or 'url': the keys next to the space bar
 * @param switchKey adds the key that switches between the native and the English letters (non-Latin languages)
 */
export function buildLayout(name, context = 'text', switchKey = false) {
  const def = languageLayouts[resolveLanguage(name)]
  const rows = def.rows.map(row => [...row])
  const currency = def.currency
  const punctuation = [',', '.']
  const [n0, n1, n2] = rows.map(row => row.length)

  // Widths in key units: rows end with a wider function key, row 2 is indented when it is shorter than row 1
  const indent = n1 < n0 ? 0.5 : 0
  const shiftWidth = 1.25
  const total = Math.max(n0 + 1.25, n1 + indent + 1.75, n2 + punctuation.length + 2 * shiftWidth)

  const lang = switchKey ? ['{lang}'] : []
  const bottom = {
    text: ['{numbers}', ...lang, '{space}', '{numbers}', '{downkeyboard}'],
    email: ['{numbers}', ...lang, '@', '{space}', '.', '{numbers}', '{downkeyboard}'],
    url: ['{numbers}', ...lang, '/', '{space}', '.com', '{numbers}', '{downkeyboard}']
  }[context]

  const letterLayer = letterRows => [
    [...letterRows[0], '{bksp}'],
    [...(indent ? ['{indent}'] : []), ...letterRows[1], '{enter}'],
    ['{shift}', ...letterRows[2], ...punctuation, '{shift}'],
    bottom
  ].map(row => row.join(' '))

  const otherCurrencies = ['€', '£', '¥', '$', '¢'].filter(c => c !== currency).slice(0, 4)
  const layout = {
    default: letterLayer(rows),
    shift: letterLayer(rows.map(row => row.map(upper))),
    symbols: [
      '1 2 3 4 5 6 7 8 9 0 {bksp}',
      `@ # ${currency} % & * - + ( ) {enter}`,
      `{symbols2} ! " ' : ; / ? _ ~ {symbols2}`,
      '{abc} , {space} . {abc} {downkeyboard}'
    ],
    symbols2: [
      '[ ] { } < > ^ ` ~ | {bksp}',
      `_ \\ = ${otherCurrencies.join(' ')} ° § • {enter}`,
      '{numbers} © ® „ “ ¿ ¡ « » … {numbers}',
      '{abc} , {space} . {abc} {downkeyboard}'
    ]
  }

  // Hints by key; in e-mail and URL fields , and . get none, the same keys sit next to the space bar there
  const hints = {}
  rows.forEach((row, r) => row.forEach((key, i) => {
    if (HINTS[r][i]) {
      hints[key] = HINTS[r][i]
    }
  }))
  // The third key of row 2 has the currency, € for currencies with more than one character (kr, zł, R$)
  hints[rows[1][2]] = [...currency].length === 1 ? currency : '€'
  if (context === 'text') {
    hints[','] = '!'
    hints['.'] = '?'
  }

  // Long-press options (hint first, then the accents) and key labels with the hint in the corner
  const longPress = {}
  const display = {}
  for (const key of [...rows.flat(), ...punctuation]) {
    const accents = [...(def.accents[key] || '')]
    for (const [k, shifted] of [[key, false], [upper(key), true]]) {
      const variants = accents.map(a => shifted ? upper(a) : a).filter(a => a !== k)
      const options = [...new Set([...(hints[key] ? [hints[key]] : []), ...variants])]
      if (options.length) {
        longPress[k] = options
      }
      if (hints[key]) {
        display[k] = `${escapeHtml(k)}<small class="vk-hint">${escapeHtml(hints[key])}</small>`
      }
    }
  }

  // flex-grow of the function keys (character keys weigh 1)
  const widths = {
    '{bksp}': total - n0,
    '{enter}': total - n1 - indent,
    '{indent}': indent,
    '{shift}': shiftWidth + (total - n2 - punctuation.length - 2 * shiftWidth) / 2,
    '{numbers}': 1.5,
    '{lang}': 1,
    '{downkeyboard}': 1.25,
    '.com': 1.5
  }
  widths['{space}'] = total - bottom.filter(key => key !== '{space}').reduce((sum, key) => sum + (widths[key] || 1), 0)

  const symbolsTotal = 12
  const symbolWidths = { '{bksp}': 2, '{enter}': 2, '{symbols2}': 1.5, '{numbers}': 1.5, '{abc}': 1.5, '{downkeyboard}': 1.25 }
  symbolWidths['{space}'] = symbolsTotal - 1.5 * 2 - 2 - 1.25

  return { layout, display, longPress, widths, symbolWidths }
}

