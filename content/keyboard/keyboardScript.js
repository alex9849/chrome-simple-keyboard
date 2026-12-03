'use strict';

import Keyboard from 'simple-keyboard';
import keyboardStyles from './keyboardStyles';
import {isVisible, triggerFormSubmit, dispatchKeyEvent, setNativeValue, getComposedParent, readableTextColor, parseColor,
  luminance, darkLuminance} from './utils'
import {languageLayouts, resolveLanguage, buildLayout} from './layouts'

export {languageLayouts, resolveLanguage}

const numericLayouts = {
  decimal: { default: ["1 2 3 {bksp}", "4 5 6 {enter}", "7 8 9 .", "{tab} 0 - {downkeyboard}"] },
  tel: { default: ["1 2 3 {bksp}", "4 5 6 {enter}", "7 8 9 +", "{tab} 0 - {downkeyboard}"] },
  numeric: { default: ["1 2 3 {bksp}", "4 5 6 {enter}", "7 8 9 -", "{tab} 0 {downkeyboard}"] }
}

// Input types that have their own picker or no text at all
const ignoredInputTypes = ['range', 'date', 'time', 'datetime-local', 'month', 'week', 'color', 'file', 'checkbox',
  'radio', 'submit', 'reset', 'button', 'image', 'hidden']
// Space between the focused field and the top of the keyboard
const visibleMargin = 16
const enterKeyLabels = { enter: "↵", done: "✓", go: "→", next: "⇥", previous: "⇤", search: "→", send: "➤" }
const hideIcon = '<svg class="vk-icon" viewBox="0 0 24 24"><path fill="currentColor" d="M20 3H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-9 3h2v2h-2V6zm0 3h2v2h-2V9zM8 6h2v2H8V6zm0 3h2v2H8V9zM5 6h2v2H5V6zm0 3h2v2H5V9zm11 4H8v-1h8v1zm0-2h-2V9h2v2zm0-3h-2V6h2v2zm3 3h-2V9h2v2zm0-3h-2V6h2v2zM12 23l4-4H8l4 4z"/></svg>'
const keyDisplay = {
  "{tab}": "↹",
  "{bksp}": "⌫",
  "{downkeyboard}": hideIcon,
  "{space}": " ",
  "{shift}": "⇧",
  "{numbers}": "?123",
  "{symbols2}": "=\\&lt;",
  "{indent}": ""
}
const keyThemes = [
  { class: 'vk-fn', buttons: '{bksp} {enter} {shift} {numbers} {symbols2} {abc} {lang} {downkeyboard} {tab}' },
  { class: 'vk-enter', buttons: '{enter}' },
  { class: 'vk-spacer', buttons: '{indent}' }
]
const longPressDelay = 350
const doubleTapDelay = 350
const repeatDelay = 500
const repeatInterval = 60

let keyboard;
// <virtual-keyboard> host, its shadow root holds the keyboard, the toggler and their styles
let keyboardHost;
let keyboardElement;
let keyboardTogglerElement;
let inputElement;
// null, 'decimal', 'tel' or 'numeric'
let numericMode = null
let keyboardHideTask = null;
let focusTask = null;
let languageName = 'english';
// { color, text }: the accent colour (Enter, caps lock, selected long-press option), null for the default
let accent = null;
// Layers of the current language and field, see buildLayout()
let layout = null;
// 'letters', 'symbols' or 'symbols2'
let layer = 'letters';
// 'off', 'once' (the next letter) or 'lock'
let shift = 'off';
let lastShiftTap = 0;
// 'text', 'email', 'url' or 'password'
let fieldContext = 'text';
// A non-Latin language shows the English letters
let latinLetters = false;
// Key with long-press options that is held down: it is typed on release
let pendingKey = null;
// Accent popup of the pending key
let popup = null;
let repeatTask = null;
let enableKeyboard = true;
let listenersRegistered = false;
let keyboardResizeObserver = null;
let domObserver = null;
// Watches the classes and styles of <html> and <body> while the keyboard is shown, a theme switch of the page
let themeObserver = null;
let themeTask = null;
let keyboardHeight = 0;
// Fixed or sticky ancestor of the focused field that was moved up above the keyboard
let liftedElement = null;
// Inline styles (per element and property) that were there before the keyboard made room
const savedStyles = new Map()

const windowEventTypes = ['input', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'selectstart', 'click']
const windowEventHandlers = new Map()
// The finger is often released over the popup and not over the key, so these listen on the window
const pointerHandlers = {
  pointerup: event => finishPress(event, true),
  pointercancel: event => finishPress(event, false),
  pointermove: event => onPointerMove(event)
}

const focusChangeHandler = () => {
  scheduleAutoToggle();
}

const windowResizeHandler = () => {
  onKeyboardResize();
}

const bodyKeyDownHandler = event => {
  onPhysicalKeyDown(event);
}

const bodyKeyUpHandler = event => {
  onPhysicalKeyUp(event);
}

export function setLanguageLayout(name) {
  languageName = resolveLanguage(name)
  latinLetters = false
  updateLayout()
}

export function getLanguageLayout() {
  return languageName
}

// textColor is optional: black or white, whichever is easier to read on the accent
export function setKeyboardAccent(color, textColor) {
  accent = color ? { color, text: textColor || getReadableTextColor(color) } : null
  applyAccent()
}

function getReadableTextColor(color) {
  const text = readableTextColor(color)
  if (text) {
    return text
  }
  // Named and other colours: the browser converts them to rgb()
  const probe = document.createElement('span')
  probe.style.color = color
  document.documentElement.append(probe)
  const rgb = window.getComputedStyle(probe).color
  probe.remove()
  return readableTextColor(rgb) || '#fff'
}

// Inline values on the host: they win over the stylesheet and over page rules
function applyAccent() {
  if (!keyboardHost) {
    return
  }
  if (accent) {
    keyboardHost.style.setProperty('--vk-accent', accent.color)
    keyboardHost.style.setProperty('--vk-accent-text', accent.text)
  } else {
    keyboardHost.style.removeProperty('--vk-accent')
    keyboardHost.style.removeProperty('--vk-accent-text')
  }
}

export function setEnableKeyboard(value) {
  enableKeyboard = value
  if (value) {
    const activeInputElement = getActiveInputElement()
    if (!activeInputElement || activeInputElement.matches(".no-keyboard, .no-keyboard-no-toggler")) {
      return
    }

    if (inputElement !== activeInputElement) {
      autoToggleKeyboard()
      return
    }

    hideKeyboardToggler();
    showKeyboard();
    return
  }

  if (isKeyboardShown()) {
    hideKeyboard()
  }
}

function removeExistingKeyboardDom() {
  document.querySelectorAll('virtual-keyboard, #virtual-keyboard, #keyboard-toggler').forEach(element => {
    element.remove()
  })
}

function destroyKeyboard() {
  if (focusTask !== null) {
    clearTimeout(focusTask)
    focusTask = null
  }

  if (listenersRegistered) {
    document.removeEventListener('focusin', focusChangeHandler, true)
    document.removeEventListener('focusout', focusChangeHandler, true)
    window.removeEventListener('resize', windowResizeHandler)
    document.body?.removeEventListener('keydown', bodyKeyDownHandler)
    document.body?.removeEventListener('keyup', bodyKeyUpHandler)
    windowEventTypes.forEach(type => {
      const handler = windowEventHandlers.get(type)
      if (handler) {
        window.removeEventListener(type, handler, true)
      }
    })
    for (const [type, handler] of Object.entries(pointerHandlers)) {
      window.removeEventListener(type, handler, true)
    }
    listenersRegistered = false
  }

  keyboardResizeObserver?.disconnect()
  keyboardResizeObserver = null
  domObserver?.disconnect()
  domObserver = null
  themeObserver?.disconnect()
  themeObserver = null
  cancelAnimationFrame(themeTask)
  themeTask = null

  if (keyboard?.destroy) {
    keyboard.destroy()
  }
  keyboard = null

  if (keyboardHideTask != null) {
    clearTimeout(keyboardHideTask)
    keyboardHideTask = null
  }
  restoreKeyboardSpace()
  cancelPress()

  inputElement = null
  numericMode = null
  layout = null

  removeExistingKeyboardDom()
}

function createShadowRoot(host) {
  const root = host.attachShadow({ mode: 'open' })
  try {
    // A constructed stylesheet is not subject to the page's style-src CSP
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(keyboardStyles)
    root.adoptedStyleSheets = [sheet]
  } catch (e) {
    const style = document.createElement('style')
    style.textContent = keyboardStyles
    root.append(style)
  }
  return root
}

export function setupKeyboard() {
  destroyKeyboard()

  // A custom element with a shadow root keeps page styles out of the keyboard and the keyboard styles out of the page
  keyboardHost = document.createElement('virtual-keyboard')
  const shadowRoot = createShadowRoot(keyboardHost)
  applyAccent()
  document.body.append(keyboardHost)

  keyboardElement = document.createElement('div')
  keyboardElement.id = "virtual-keyboard"
  keyboardElement.style.display = "none"
  // Taps inside the keyboard must not take the focus away from the input
  keyboardElement.onmousedown = e => e.preventDefault()
  keyboardElement.ontouchstart = e => e.preventDefault()
  shadowRoot.append(keyboardElement)
  let keyboardWrapper = document.createElement('div')
  keyboardWrapper.className = 'simple-keyboard keyboard-wrapper'
  keyboardElement.append(keyboardWrapper)

  keyboardTogglerElement = document.createElement('div');
  keyboardTogglerElement.id = 'keyboard-toggler';
  keyboardTogglerElement.className = 'hidden';
  keyboardTogglerElement.onmousedown = e => e.preventDefault();
  keyboardTogglerElement.ontouchstart = e => e.preventDefault()
  keyboardTogglerElement.onclick = e => toggleKeyboard();
  shadowRoot.append(keyboardTogglerElement);
  document.addEventListener('focusin', focusChangeHandler, true);
  document.addEventListener('focusout', focusChangeHandler, true);
  window.addEventListener('resize', windowResizeHandler);
  document.body.addEventListener('keydown', bodyKeyDownHandler);
  document.body.addEventListener('keyup', bodyKeyUpHandler);

  windowEventTypes.forEach(type => {
    const handler = event => {
      if(event.composedPath().includes(keyboardElement)) {
        event.preventDefault()
      }
    }
    windowEventHandlers.set(type, handler)
    window.addEventListener(type, handler, true);
  });
  for (const [type, handler] of Object.entries(pointerHandlers)) {
    window.addEventListener(type, handler, true)
  }
  listenersRegistered = true

  keyboard = new Keyboard(keyboardWrapper, {
    onKeyPress: (button, event) => onKeyPress(button, event),
    onKeyReleased: button => onKeyRelease(button),
    layout: { default: [] },
    // Holding a key types it once: ⌫ repeats on its own, other keys have long-press options
    disableButtonHold: true,
    physicalKeyboardHighlight: true,
    physicalKeyboardHighlightBgColor: "#b6b6b6"
  });
  updateLayout()
  if (typeof ResizeObserver === 'function') {
    keyboardResizeObserver = new ResizeObserver(() => onKeyboardResize())
    keyboardResizeObserver.observe(keyboardElement)
  }
  domObserver = new MutationObserver(onDomChange)
  hideKeyboard()
  scheduleAutoToggle()
}

function isKeyboardShown() {
  if(!keyboardElement) {
    return false
  }
  return isVisible(keyboardElement)
}

// Focus changes are handled in the next tick, so moving from one field to another doesn't hide the keyboard in between
function scheduleAutoToggle() {
  if (focusTask !== null) {
    clearTimeout(focusTask)
  }
  focusTask = setTimeout(() => {
    focusTask = null
    autoToggleKeyboard()
  })
}

function onKeyboardResize() {
  if (!isKeyboardShown()) {
    return
  }
  updateKeyboardSpace()
  ensureVisible(inputElement)
}

// Runs while a field has the focus: a removed field doesn't always fire a blur, and overlays that are added
// to the body while the keyboard is up need room as well
function onDomChange(records) {
  if (inputElement && !inputElement.isConnected) {
    onFocusOut()
    return
  }
  if (isKeyboardShown() && records.some(record => record.target === document.body)) {
    onKeyboardResize()
  }
}

function onPhysicalKeyUp(event) {
  if(!event.isTrusted) {
    return event
  }
  // The physical Shift key shows the capitals while it is held
  if (!numericMode && event.key === 'Shift' && shift === 'once') {
    shift = 'off'
    autoCapitalize()
    render()
  }
  return event
}

function onPhysicalKeyDown(event) {
  if(!event.isTrusted) {
    return event
  }

  if (event.key === 'Escape' && inputElement && isKeyboardShown()) {
    onFocusOut()
    return event
  }

  if (!numericMode && event.key === 'Shift' && shift === 'off') {
    shift = 'once'
    render()
  }
  return event
}

function onKeyRelease(button) {
  switch (button) {
    case "{downkeyboard}":
      onFocusOut()
      break
  }
}

function isTextControl(element) {
  return element.tagName === 'INPUT' || element.tagName === 'TEXTAREA'
}

// execCommand edits like real typing: it respects the caret, the selection and maxlength, keeps the undo history
// and fires beforeinput/input, so frameworks like React and Vue pick up the change.
function execEdit(command, text) {
  if (!inputElement || getActiveInputElement() !== inputElement) {
    return false
  }
  try {
    return document.execCommand(command, false, text)
  } catch (e) {
    return false
  }
}

function getSelectionRange(element, value) {
  // null for input types without a selection API (e.g. email, number)
  const start = element.selectionStart ?? value.length
  const end = element.selectionEnd ?? value.length
  return [start, end]
}

function setCaret(element, pos) {
  try {
    element.setSelectionRange(pos, pos)
  } catch (e) {
    // input type without a selection API
  }
}

function insertText(text) {
  if (execEdit('insertText', text) || !isTextControl(inputElement)) {
    return
  }
  // Fallback for browsers without execCommand support
  const value = String(inputElement.value)
  const [start, end] = getSelectionRange(inputElement, value)
  if (inputElement.maxLength >= 0) {
    text = text.substring(0, Math.max(0, inputElement.maxLength - (value.length - (end - start))))
  }
  if (!text) {
    return
  }
  setNativeValue(inputElement, value.substring(0, start) + text + value.substring(end))
  setCaret(inputElement, start + text.length)
}

function deleteText(forward = false) {
  if (execEdit(forward ? 'forwardDelete' : 'delete') || !isTextControl(inputElement)) {
    return
  }
  // Fallback for browsers without execCommand support
  const value = String(inputElement.value)
  let [start, end] = getSelectionRange(inputElement, value)
  if (start === end) {
    if (forward) {
      end = Math.min(value.length, end + 1)
    } else {
      start = Math.max(0, start - 1)
    }
  }
  if (start === end) {
    return
  }
  setNativeValue(inputElement, value.substring(0, start) + value.substring(end))
  setCaret(inputElement, start)
}

// Fires keydown (and keypress for characters and Enter), runs the action unless a listener prevented it, then keyup
function pressKey(key, action) {
  const target = inputElement
  const shiftKey = shift !== 'off'
  let proceed = dispatchKeyEvent(target, 'keydown', key, shiftKey)
  if (proceed && (key.length === 1 || key === 'Enter')) {
    proceed = dispatchKeyEvent(target, 'keypress', key, shiftKey)
  }
  if (proceed && target === inputElement) {
    action()
  }
  dispatchKeyEvent(target, 'keyup', key, shiftKey)
}

function typeText(text) {
  if (text.length === 1) {
    pressKey(text, () => insertText(text))
  } else {
    insertText(text)
  }
}

function onKeyPress(button, event) {
  if (!inputElement || !button) {
    return;
  }
  if (button === '{downkeyboard}') {
    return;
  }
  if (!inputElement.isConnected) {
    onFocusOut()
    return;
  }
  // A key pressed while another one is still held: the held one comes first
  finishPress(null, true)

  if (numericMode === 'decimal') {
    const value = String(inputElement.value ?? '')
    if(button === ',') {
      button = '.'
    }
    if (button === '.' && value.includes('.')) {
      return;
    }
    if (button === '-' && (value.includes('-') || (inputElement.selectionStart ?? value.length) !== 0)) {
      return;
    }
  }

  if (!numericMode && layer === 'letters' && layout.longPress[button]) {
    // Typed on release, unless the long-press opens the popup first
    pendingKey = {
      button,
      pointerId: event?.pointerId,
      x: event?.clientX,
      element: event?.target?.closest?.('.hg-button'),
      task: setTimeout(onLongPress, longPressDelay)
    }
    return;
  }

  switch (button) {
    case "{shift}":
      onShiftTap()
      break
    case "{numbers}":
      setLayer('symbols')
      break
    case "{symbols2}":
      setLayer('symbols2')
      break
    case "{abc}":
      setLayer('letters')
      break
    case "{lang}":
      latinLetters = !latinLetters
      updateLayout()
      break
    case "{enter}":
      handleEnter()
      afterEdit()
      break
    case "{bksp}":
      backspace()
      repeatTask = setTimeout(function repeat() {
        backspace()
        repeatTask = setTimeout(repeat, repeatInterval)
      }, repeatDelay)
      break
    case "{tab}":
      handleTab(shift === 'off')
      break
    case "{space}":
      typeKey(" ")
      // Back to the letters after a space, as on tablet keyboards
      if (layer !== 'letters') {
        setLayer('letters')
      }
      break
    default:
      // Ignore function keys that this keyboard doesn't know
      if (!/^\{.+\}$/.test(button)) {
        typeKey(button)
      }
      break
  }
}

function typeKey(text) {
  typeText(text)
  if (shift === 'once') {
    shift = 'off'
  }
  afterEdit()
}

function backspace() {
  pressKey('Backspace', () => deleteText())
  afterEdit()
}

function afterEdit() {
  if (!numericMode && inputElement) {
    autoCapitalize()
    render()
  }
}

function onShiftTap() {
  const now = Date.now()
  // Two quick taps lock the capitals, whatever the first one did; a single tap toggles one capital
  if (shift !== 'lock' && now - lastShiftTap < doubleTapDelay) {
    shift = 'lock'
  } else {
    shift = shift === 'off' ? 'once' : 'off'
  }
  lastShiftTap = shift === 'lock' ? 0 : now
  render()
}

function setLayer(name) {
  layer = name
  autoCapitalize()
  render()
}

function onLongPress() {
  const pending = pendingKey
  pending.task = null
  const options = layout.longPress[pending.button]
  const element = pending.element?.isConnected ? pending.element
    : keyboardElement.querySelector(`[data-skbtn="${CSS.escape(pending.button)}"]`)
  // The first accent is preselected, a key with only a hint offers just that
  openPopup(element, options, options.length > 1 ? 1 : 0)
}

function openPopup(keyElement, options, index) {
  const element = document.createElement('div')
  element.className = 'vk-popup'
  for (const option of options) {
    const item = document.createElement('div')
    item.className = 'vk-popup-item'
    item.textContent = option
    element.append(item)
  }
  keyboardElement.append(element)
  popup = { element, options, index: 0, moved: false }
  selectPopupItem(index)

  // The preselected option sits above the key, the popup stays inside the keyboard
  const key = keyElement.getBoundingClientRect()
  const board = keyboardElement.getBoundingClientRect()
  const selected = element.children[index]
  let left = key.left + key.width / 2 - board.left - (selected.offsetLeft + selected.offsetWidth / 2)
  left = Math.max(4, Math.min(left, board.width - element.offsetWidth - 4))
  element.style.left = left + 'px'
  element.style.top = (key.top - board.top - element.offsetHeight - 4) + 'px'
}

function selectPopupItem(index) {
  popup.index = index
  Array.from(popup.element.children).forEach((item, i) => item.classList.toggle('vk-selected', i === index))
}

function closePopup() {
  popup?.element.remove()
  popup = null
}

// Sliding the finger selects the option closest to it
function onPointerMove(event) {
  if (!popup || (pendingKey.pointerId !== undefined && event.pointerId !== pendingKey.pointerId)) {
    return
  }
  if (!popup.moved && Math.abs(event.clientX - pendingKey.x) < 8) {
    return
  }
  popup.moved = true
  let best = popup.index
  let bestDistance = Infinity
  Array.from(popup.element.children).forEach((item, i) => {
    const r = item.getBoundingClientRect()
    const dx = Math.max(r.left - event.clientX, 0, event.clientX - r.right)
    const dy = Math.max(r.top - event.clientY, 0, event.clientY - r.bottom)
    if (dx * dx + dy * dy < bestDistance) {
      bestDistance = dx * dx + dy * dy
      best = i
    }
  })
  selectPopupItem(best)
}

// Releasing a pointer types its pending key (or the selected option) and stops the ⌫ repeat.
// Called without an event when another key is pressed.
function finishPress(event, commit) {
  if (event && pendingKey?.pointerId !== undefined && event.pointerId !== pendingKey.pointerId) {
    return
  }
  clearTimeout(repeatTask)
  repeatTask = null
  const pending = pendingKey
  if (!pending) {
    return
  }
  pendingKey = null
  clearTimeout(pending.task)
  const text = popup ? popup.options[popup.index] : pending.button
  closePopup()
  if (commit && inputElement) {
    typeKey(text)
  }
}

function cancelPress() {
  finishPress(null, false)
}

function isEditable(element) {
  if (!element || element.disabled || element.readOnly) {
    return false
  }
  if (element.isContentEditable || element.tagName === 'TEXTAREA') {
    return true
  }
  return element.tagName === 'INPUT' && !ignoredInputTypes.includes(element.type)
}

function getNumericMode(element) {
  const inputMode = (element.getAttribute('inputmode') || '').toLowerCase()
  if (element.type === 'number' || inputMode === 'decimal') {
    return 'decimal'
  }
  if (element.type === 'tel' || inputMode === 'tel') {
    return 'tel'
  }
  if (inputMode === 'numeric') {
    return 'numeric'
  }
  return null
}

function onFocus(target) {
  if (target.matches(".no-keyboard-no-toggler")) {
    hideKeyboardToggler();
    onFocusOut()
    return;
  }
  onFocusOut()
  inputElement = target
  numericMode = getNumericMode(target)
  fieldContext = getFieldContext(target)
  // E-mail addresses and URLs are typed in Latin letters
  latinLetters = languageLayouts[languageName].latin === false && ['email', 'url'].includes(fieldContext)
  domObserver?.observe(document.body, { childList: true, subtree: true })
  updateLayout();

  if (inputElement.matches(".no-keyboard")) {
    showKeyboardToggler();
    return;
  }

  hideKeyboardToggler();
  if (!enableKeyboard) {
    hideKeyboard();
    return;
  }

  showKeyboard();
}

// Scrolls the scrollable ancestors and then the window, but only as far as needed,
// so that the element ends up a bit above the keyboard
function ensureVisible(element) {
  if (!element?.isConnected || !isKeyboardShown()) {
    return
  }
  const keyboardTop = keyboardElement.getBoundingClientRect().top

  let parent = getComposedParent(element)
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const overflowY = window.getComputedStyle(parent).overflowY
    if (/(auto|scroll|overlay)/.test(overflowY) && parent.scrollHeight > parent.clientHeight) {
      const parentRect = parent.getBoundingClientRect()
      const top = parentRect.top + parent.clientTop
      const bottom = Math.min(top + parent.clientHeight, keyboardTop)
      scrollIntoRange(parent, element.getBoundingClientRect(), top, bottom)
    }
    parent = getComposedParent(parent)
  }
  scrollIntoRange(window, element.getBoundingClientRect(), 0, keyboardTop)
}

function scrollIntoRange(scroller, rect, top, bottom) {
  let delta = 0
  if (rect.bottom > bottom - visibleMargin) {
    // Scroll down, but never so far that the top of the element leaves the visible range
    delta = Math.min(rect.bottom - bottom + visibleMargin, rect.top - top - visibleMargin)
    delta = Math.max(delta, 0)
  } else if (rect.top < top + visibleMargin) {
    delta = rect.top - top - visibleMargin
  }
  if (delta !== 0) {
    scroller.scrollBy({ top: delta, behavior: 'instant' })
  }
}

function showKeyboardToggler() {
  placeKeyboard()
  keyboardTogglerElement.classList.remove("hidden");
}

// Like element.closest(), but also looks beyond shadow roots
function closestComposed(element, selector) {
  for (let el = element; el; el = getComposedParent(el)) {
    if (el.matches?.(selector)) {
      return el
    }
  }
  return null
}

function getModalDialog(element) {
  const dialog = closestComposed(element, 'dialog')
  try {
    return dialog?.matches(':modal') ? dialog : null
  } catch (e) {
    return null
  }
}

// A modal <dialog> makes everything outside of it inert, so the keyboard has to live inside the dialog
function placeKeyboard() {
  const parent = getModalDialog(inputElement) || document.body
  if (keyboardHost && keyboardHost.parentNode !== parent) {
    parent.append(keyboardHost)
  }
}

function hideKeyboardToggler() {
  keyboardTogglerElement.classList.add("hidden");
}

function toggleKeyboard() {
  if (!enableKeyboard) {
    return;
  }

  if (keyboardElement.style.display === "none") {
    showKeyboard();
  } else {
    hideKeyboard();
  }
}

function handleEnter() {
  const element = inputElement
  const hint = (element.getAttribute('enterkeyhint') || '').toLowerCase()
  if (hint === 'next' || hint === 'previous') {
    handleTab(hint === 'next')
    return
  }
  // As on touch keyboards of mobile browsers: in a form without enterkeyhint, Enter moves on to the next field until the last one
  const nextField = hint ? null : getNextFormField(element)
  pressKey('Enter', () => {
    if (nextField) {
      nextField.focus()
      return
    }
    if (element.isContentEditable) {
      if (!execEdit('insertLineBreak')) {
        insertText('\n')
      }
      return
    }
    if (element.tagName === 'TEXTAREA') {
      insertText('\n')
      return
    }
    if (triggerFormSubmit(element)) {
      onFocusOut()
    }
  })
}

// The next field of the element's form that the keyboard opens for, null for multi-line fields and the last field
function getNextFormField(element) {
  const form = element.form || element.closest('form')
  if (!form || element.isContentEditable || element.tagName === 'TEXTAREA') {
    return null
  }
  const fields = Array.from(form.querySelectorAll('input, textarea, [contenteditable]'))
    .filter(el => el === element || (isEditable(el) && el.tabIndex >= 0 && isVisible(el)
      && !el.matches('.no-keyboard, .no-keyboard-no-toggler')))
  return fields[fields.indexOf(element) + 1] || null
}

function handleTab(forward = true) {
  const element = inputElement
  pressKey('Tab', () => {
    // The document or the shadow root the field lives in
    const root = element.getRootNode()
    const focusable = Array.from(root.querySelectorAll('input, textarea, [contenteditable]'))
      .filter(el => isEditable(el) && el.tabIndex >= 0 && isVisible(el))
    if (!focusable.length) {
      return
    }
    const index = focusable.indexOf(element)
    let nextIndex;
    if (forward) {
      nextIndex = (index + 1) % focusable.length;
    } else {
      nextIndex = (index - 1 + focusable.length) % focusable.length;
    }
    focusable[nextIndex].focus();
  })
}

function onFocusOut() {
  if(inputElement) {
    const element = inputElement
    inputElement = null
    element.blur()
  }
  numericMode = null
  cancelPress()
  domObserver?.disconnect()
  hideKeyboard()
  hideKeyboardToggler()
}

function showKeyboard() {
  if (!enableKeyboard) {
    hideKeyboard();
    return;
  }

  if(keyboardHideTask != null) {
    clearTimeout(keyboardHideTask)
    keyboardHideTask = null;
  }
  placeKeyboard()
  updateTheme()
  if (!themeObserver && typeof MutationObserver === 'function') {
    themeObserver = new MutationObserver(scheduleThemeUpdate)
    for (const element of [document.documentElement, document.body]) {
      themeObserver.observe(element, { attributes: true, attributeFilter: ['class', 'style'] })
    }
  }
  keyboardElement.style.display = ""
  updateKeyboardSpace()
  ensureVisible(inputElement)
}

function scheduleThemeUpdate() {
  if (themeTask === null) {
    themeTask = requestAnimationFrame(() => {
      themeTask = null
      updateTheme()
    })
  }
}

// The keyboard matches the page behind it: dark keys on a dark background
function updateTheme() {
  if (keyboardHost) {
    keyboardHost.setAttribute('theme', luminance(getPageBackground()) < darkLuminance ? 'dark' : 'light')
  }
}

// The colour the page shows at the bottom centre of the viewport, behind the keyboard: the backgrounds of the
// element there and its ancestors, blended from the top down to the canvas
function getPageBackground() {
  const element = document.elementsFromPoint(window.innerWidth / 2, window.innerHeight - 1)
    .find(el => el !== keyboardHost)
  // A body shorter than the viewport still paints its background on the canvas below <html>
  const layers = []
  for (let el = element || document.body; el; el = getComposedParent(el)) {
    layers.push(el)
  }
  if (document.body && !layers.includes(document.body)) {
    layers.push(document.body)
  }
  const color = [0, 0, 0]
  let coverage = 0
  for (const el of layers) {
    if (coverage >= 0.99) {
      break
    }
    const [r, g, b, alpha] = parseColor(window.getComputedStyle(el).backgroundColor) || [0, 0, 0, 0]
    const share = alpha * (1 - coverage)
    color[0] += r * share
    color[1] += g * share
    color[2] += b * share
    coverage += share
  }
  // The rest is the canvas: dark when the page asks for a dark colour scheme and the system has one
  const scheme = window.getComputedStyle(document.documentElement).colorScheme + ' '
    + (document.querySelector('meta[name="color-scheme"]')?.content || '')
  const darkCanvas = /dark/.test(scheme) && (!/light/.test(scheme) || window.matchMedia('(prefers-color-scheme: dark)').matches)
  const canvas = darkCanvas ? 18 : 255
  return color.map(c => c + canvas * (1 - coverage))
}

function setImportantStyle(element, property, value) {
  let saved = savedStyles.get(element)
  if (!saved) {
    saved = new Map()
    savedStyles.set(element, saved)
  }
  if (!saved.has(property)) {
    saved.set(property, {
      value: element.style.getPropertyValue(property),
      priority: element.style.getPropertyPriority(property)
    })
  }
  element.style.setProperty(property, value, 'important')
}

function restoreStyles(element) {
  for (const [property, saved] of savedStyles.get(element) || []) {
    if (saved.value) {
      element.style.setProperty(property, saved.value, saved.priority)
    } else {
      element.style.removeProperty(property)
    }
  }
  savedStyles.delete(element)
}

// The nearest fixed or sticky ancestor of the field that sits at the bottom of the viewport (a footer or toolbar)
// and still fits on the screen when it is moved up by the keyboard height
function findBottomBar(element, currentShift) {
  for (let el = element; el && el !== document.body && el !== document.documentElement; el = getComposedParent(el)) {
    if (el.nodeType !== Node.ELEMENT_NODE || !/fixed|sticky/.test(window.getComputedStyle(el).position)) {
      continue
    }
    const rect = el.getBoundingClientRect()
    // undo our own shift before measuring
    const shift = el === liftedElement ? currentShift : 0
    if (rect.bottom + shift >= window.innerHeight - 2 && rect.top + shift - keyboardHeight >= 0) {
      return el
    }
  }
  return null
}

// Makes room below the page (and full screen overlays) so everything can be scrolled above the keyboard
function updateKeyboardSpace() {
  const currentShift = keyboardHeight
  keyboardHeight = keyboardElement.offsetHeight
  const bar = findBottomBar(inputElement, currentShift)
  if (liftedElement && liftedElement !== bar) {
    restoreStyles(liftedElement)
  }
  liftedElement = bar
  const height = keyboardHeight + 'px'
  document.documentElement.style.setProperty('--vk-height', height)
  // A bit more than the keyboard, so even the last field of the page can sit above it
  setImportantStyle(document.body, 'padding-bottom', (keyboardHeight + visibleMargin) + 'px')
  for (const fixed of document.querySelectorAll('.fixed-full')) {
    setImportantStyle(fixed, 'padding-bottom', height)
  }
  if (bar) {
    setImportantStyle(bar, 'translate', `0 -${height}`)
  }
  const dialog = getModalDialog(inputElement)
  if (dialog) {
    // Centre the dialog in the space above the keyboard
    setImportantStyle(dialog, 'bottom', height)
    setImportantStyle(dialog, 'max-height', `calc(100% - ${height} - 2em - 6px)`)
  }
}

function restoreKeyboardSpace() {
  for (const element of [...savedStyles.keys()]) {
    restoreStyles(element)
  }
  liftedElement = null
  document.documentElement.style.removeProperty('--vk-height')
  keyboardHeight = 0
}

function getActiveInputElement() {
  let active = document.activeElement
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement
  }
  return isEditable(active) ? active : null
}

function autoToggleKeyboard() {
  const activeInputElement = getActiveInputElement()

  if(activeInputElement) {
    if (inputElement === activeInputElement) {
      return
    }

    onFocus(activeInputElement)
  } else {
    if (inputElement === null) {
      return;
    }

    onFocusOut()
  }
}

function hideKeyboard() {
  if (keyboardHideTask != null) {
    clearTimeout(keyboardHideTask)
  }
  keyboardHideTask = setTimeout(() => {
    keyboardHideTask = null;
    themeObserver?.disconnect()
    themeObserver = null
    keyboardElement.style.display = "none"
    restoreKeyboardSpace()
    placeKeyboard()
  })
}

// Typing starts with a capital at the start of the field and of a sentence, except where words aren't sentences
function autoCapitalize() {
  if (shift === 'lock' || layer !== 'letters' || !inputElement) {
    return
  }
  const attribute = (inputElement.getAttribute('autocapitalize') || '').toLowerCase()
  if (fieldContext !== 'text' || attribute === 'off' || attribute === 'none') {
    shift = 'off'
    return
  }
  const before = getTextBeforeCaret(inputElement)
  shift = /(^|\n)\s*$|[.!?¿¡]\s+$/.test(before) ? 'once' : 'off'
}

function getTextBeforeCaret(element) {
  if (isTextControl(element)) {
    const value = String(element.value)
    return value.substring(0, element.selectionStart ?? value.length)
  }
  try {
    const selection = element.getRootNode().getSelection?.() || window.getSelection()
    const range = document.createRange()
    range.selectNodeContents(element)
    range.setEnd(selection.anchorNode, selection.anchorOffset)
    return range.toString()
  } catch (e) {
    return ''
  }
}

function getFieldContext(element) {
  const inputMode = (element.getAttribute('inputmode') || '').toLowerCase()
  for (const context of ['email', 'url', 'password']) {
    if (element.type === context || inputMode === context) {
      return context
    }
  }
  return 'text'
}

// Builds the layers for the current language and field
export function updateLayout() {
  if (!keyboard) {
    return
  }
  cancelPress()
  keyboardElement.classList.toggle('vk-numeric', !!numericMode)
  const switchKey = languageLayouts[languageName].latin === false
  layout = buildLayout(latinLetters ? 'english' : languageName, fieldContext === 'password' ? 'text' : fieldContext, switchKey)
  layer = 'letters'
  shift = 'off'
  autoCapitalize()
  render()
}

function render() {
  if (!keyboard || !layout) {
    return
  }
  if (numericMode) {
    keyboard.setOptions({
      layout: numericLayouts[numericMode],
      layoutName: 'default',
      display: { ...keyDisplay, "{enter}": getEnterLabel(inputElement) },
      buttonAttributes: [],
      buttonTheme: keyThemes
    })
    return
  }
  const letters = layer === 'letters'
  const widths = letters ? layout.widths : layout.symbolWidths
  const nativeLabel = languageLayouts[languageName].abc || 'ABC'
  keyboard.setOptions({
    layout: layout.layout,
    layoutName: letters ? (shift === 'off' ? 'default' : 'shift') : layer,
    display: {
      ...keyDisplay,
      ...(letters ? layout.display : {}),
      "{enter}": getEnterLabel(inputElement),
      "{shift}": shift === 'off' ? '⇧' : '⬆',
      "{abc}": latinLetters ? 'ABC' : nativeLabel,
      // The key shows the letters it switches to
      "{lang}": latinLetters ? nativeLabel : 'ABC'
    },
    buttonAttributes: Object.entries(widths).filter(([, width]) => width > 0)
      .map(([buttons, width]) => ({ attribute: 'style', value: `flex-grow: ${width}`, buttons })),
    buttonTheme: [
      ...keyThemes,
      ...(shift === 'off' ? [] : [{ class: shift === 'lock' ? 'vk-shift-lock' : 'vk-shift-once', buttons: '{shift}' }])
    ]
  })
}

// enterkeyhint wins, otherwise a newline in multi-line fields, "next" in forms with a later field, "go" on the last
// field of a form (Enter submits it) and a plain Enter
function getEnterLabel(element) {
  const hint = (element?.getAttribute('enterkeyhint') || '').toLowerCase()
  if (enterKeyLabels[hint]) {
    return enterKeyLabels[hint]
  }
  if (!element || element.isContentEditable || element.tagName === 'TEXTAREA') {
    return enterKeyLabels.enter
  }
  if (getNextFormField(element)) {
    return enterKeyLabels.next
  }
  return element.form || element.closest('form') ? enterKeyLabels.go : enterKeyLabels.enter
}
