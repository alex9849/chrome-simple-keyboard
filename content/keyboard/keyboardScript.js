'use strict';

import Keyboard from 'simple-keyboard';
import keyboardStyles from './keyboardStyles';
import {isVisible, triggerFormSubmit, dispatchKeyEvent, setNativeValue, getComposedParent} from './utils'
import arabic from "simple-keyboard-layouts/build/layouts/arabic";
import assamese from "simple-keyboard-layouts/build/layouts/assamese";
import armenianEastern from "simple-keyboard-layouts/build/layouts/armenianEastern";
import armenianWestern from "simple-keyboard-layouts/build/layouts/armenianWestern";
import balochi from "simple-keyboard-layouts/build/layouts/balochi";
import belarusian from "simple-keyboard-layouts/build/layouts/belarusian";
import bengali from "simple-keyboard-layouts/build/layouts/bengali";
import brazilian from "simple-keyboard-layouts/build/layouts/brazilian";
import burmese from "simple-keyboard-layouts/build/layouts/burmese";
import chinese from "simple-keyboard-layouts/build/layouts/chinese";
import czech from "simple-keyboard-layouts/build/layouts/czech";
import english from "simple-keyboard-layouts/build/layouts/english";
import farsi from "simple-keyboard-layouts/build/layouts/farsi";
import french from "simple-keyboard-layouts/build/layouts/french";
import georgian from "simple-keyboard-layouts/build/layouts/georgian";
import german from "simple-keyboard-layouts/build/layouts/german";
import gilaki from "simple-keyboard-layouts/build/layouts/gilaki";
import greek from "simple-keyboard-layouts/build/layouts/greek";
import hebrew from "simple-keyboard-layouts/build/layouts/hebrew";
import hindi from "simple-keyboard-layouts/build/layouts/hindi";
import hungarian from "simple-keyboard-layouts/build/layouts/hungarian";
import italian from "simple-keyboard-layouts/build/layouts/italian";
import japanese from "simple-keyboard-layouts/build/layouts/japanese";
import kannada from "simple-keyboard-layouts/build/layouts/kannada";
import korean from "simple-keyboard-layouts/build/layouts/korean";
import kurdish from "simple-keyboard-layouts/build/layouts/kurdish";
import macedonian from "simple-keyboard-layouts/build/layouts/macedonian";
import malayalam from "simple-keyboard-layouts/build/layouts/malayalam";
import nigerian from "simple-keyboard-layouts/build/layouts/nigerian";
import nko from "simple-keyboard-layouts/build/layouts/nko";
import norwegian from "simple-keyboard-layouts/build/layouts/norwegian";
import odia from "simple-keyboard-layouts/build/layouts/odia";
import polish from "simple-keyboard-layouts/build/layouts/polish";
import punjabi from "simple-keyboard-layouts/build/layouts/punjabi";
import russian from "simple-keyboard-layouts/build/layouts/russian";
import russianOld from "simple-keyboard-layouts/build/layouts/russianOld";
import sindhi from "simple-keyboard-layouts/build/layouts/sindhi";
import spanish from "simple-keyboard-layouts/build/layouts/spanish";
import swedish from "simple-keyboard-layouts/build/layouts/swedish";
import telugu from "simple-keyboard-layouts/build/layouts/telugu";
import thai from "simple-keyboard-layouts/build/layouts/thai";
import turkish from "simple-keyboard-layouts/build/layouts/turkish";
import ukrainian from "simple-keyboard-layouts/build/layouts/ukrainian";
import urdu from "simple-keyboard-layouts/build/layouts/urdu";
import urduStandard from "simple-keyboard-layouts/build/layouts/urduStandard";
import uyghur from "simple-keyboard-layouts/build/layouts/uyghur";

export const languageLayouts = {
  arabic,
  assamese,
  armenianEastern,
  armenianWestern,
  balochi,
  belarusian,
  bengali,
  brazilian,
  burmese,
  chinese,
  czech,
  english,
  farsi,
  french,
  georgian,
  german,
  gilaki,
  greek,
  hebrew,
  hindi,
  hungarian,
  italian,
  japanese,
  kannada,
  korean,
  kurdish,
  macedonian,
  malayalam,
  nigerian,
  nko,
  norwegian,
  odia,
  polish,
  punjabi,
  russian,
  russianOld,
  sindhi,
  spanish,
  swedish,
  telugu,
  thai,
  turkish,
  ukrainian,
  urdu,
  urduStandard,
  uyghur
}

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
const keyDisplay = {
  "{tab}": "↹",
  "{bksp}": "⌫",
  "{downkeyboard}": "▼",
  "{space}": " ",
  "{lock}": "⇪",
  "{shift}": "⇧",
  "{enter}": enterKeyLabels.enter
}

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
let languageLayout = createKeyboardLayout(english);
let shiftPressed = false;
let lockPressed = false;
let enableKeyboard = true;
let listenersRegistered = false;
let keyboardResizeObserver = null;
let domObserver = null;
let keyboardHeight = 0;
// Fixed or sticky ancestor of the focused field that was moved up above the keyboard
let liftedElement = null;
// Inline styles (per element and property) that were there before the keyboard made room
const savedStyles = new Map()

const windowEventTypes = ['input', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'selectstart', 'click']
const windowEventHandlers = new Map()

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

function appendDownKeyboardKey(rows = []) {
  if (!rows.length) {
    return rows
  }

  const normalizedRows = [...rows]
  const lastRowIndex = normalizedRows.length - 1
  if (!normalizedRows[lastRowIndex].includes("{downkeyboard}")) {
    normalizedRows[lastRowIndex] += " {downkeyboard}"
  }
  return normalizedRows
}

function createKeyboardLayout(layout) {
  const resolvedLayout = typeof layout === "string" ? languageLayouts[layout] : layout
  const fallbackLayout = resolvedLayout || english

  return {
    ...fallbackLayout,
    layout: {
      ...fallbackLayout.layout,
      default: appendDownKeyboardKey(fallbackLayout.layout?.default),
      shift: appendDownKeyboardKey(fallbackLayout.layout?.shift)
    }
  }
}

export function setLanguageLayout(layout) {
  languageLayout = createKeyboardLayout(layout)
  updateLayout()
}

export function getLanguageLayout() {
  return languageLayout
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
    listenersRegistered = false
  }

  keyboardResizeObserver?.disconnect()
  keyboardResizeObserver = null
  domObserver?.disconnect()
  domObserver = null

  if (keyboard?.destroy) {
    keyboard.destroy()
  }
  keyboard = null

  if (keyboardHideTask != null) {
    clearTimeout(keyboardHideTask)
    keyboardHideTask = null
  }
  restoreKeyboardSpace()

  inputElement = null
  numericMode = null
  shiftPressed = false
  lockPressed = false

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

  if (!languageLayout) {
    languageLayout = createKeyboardLayout(english)
  }

  // A custom element with a shadow root keeps page styles out of the keyboard and the keyboard styles out of the page
  keyboardHost = document.createElement('virtual-keyboard')
  const shadowRoot = createShadowRoot(keyboardHost)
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
  listenersRegistered = true

  keyboard = new Keyboard(keyboardWrapper, {
    onKeyPress: button => onKeyPress(button),
    onKeyReleased: button => onKeyRelease(button),
    ...languageLayout,
    display: keyDisplay,
    physicalKeyboardHighlight: true,
    physicalKeyboardHighlightBgColor: "#b6b6b6"
  });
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
  if(!numericMode && event.key === 'Shift') {
    setShiftPress(false)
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

  if(!numericMode && event.key === 'Shift') {
    setShiftPress(true)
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
  let proceed = dispatchKeyEvent(target, 'keydown', key, shiftPressed)
  if (proceed && (key.length === 1 || key === 'Enter')) {
    proceed = dispatchKeyEvent(target, 'keypress', key, shiftPressed)
  }
  if (proceed && target === inputElement) {
    action()
  }
  dispatchKeyEvent(target, 'keyup', key, shiftPressed)
}

function typeText(text) {
  if (text.length === 1) {
    pressKey(text, () => insertText(text))
  } else {
    insertText(text)
  }
}

function onKeyPress(button) {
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

  switch (button) {
    case "{shift}":
      setShiftPress(!shiftPressed);
      break
    case "{lock}":
      setLockPress(!lockPressed);
      break
    case "{enter}":
      handleEnter()
      break
    case "{bksp}":
      pressKey('Backspace', () => deleteText())
      break
    case "{delete}":
      pressKey('Delete', () => deleteText(true))
      break
    case "{tab}":
      handleTab(!shiftPressed)
      break
    case "{space}":
      typeText(" ")
      break
    default:
      // Ignore function keys that this keyboard doesn't know
      if (!/^\{.+\}$/.test(button)) {
        typeText(button)
      }
      break
  }

  if (button !== "{shift}") {
    setShiftPress(false)
  }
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
  pressKey('Enter', () => {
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
  keyboardElement.style.display = ""
  updateKeyboardSpace()
  ensureVisible(inputElement)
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
    keyboardElement.style.display = "none"
    restoreKeyboardSpace()
    placeKeyboard()
  })
}

function setLockPress(value) {
  if(lockPressed === value) {
    return
  }
  lockPressed = value
  updateShiftLayout()
}

function setShiftPress(value) {
  if(shiftPressed === value) {
    return
  }
  shiftPressed = value
  updateShiftLayout()
}

function isShiftLayoutActive() {
  return (shiftPressed || lockPressed) && !(shiftPressed && lockPressed)
}

export function updateLayout() {
  if(!keyboard) {
    return
  }
  keyboardElement.classList.toggle('vk-numeric', !!numericMode)
  keyboard.setOptions({ display: { ...keyDisplay, "{enter}": getEnterLabel(inputElement) } })
  if(numericMode) {
    keyboard.setOptions({
      layout: numericLayouts[numericMode],
      layoutName: "default"
    })
    keyboard.removeButtonTheme("{downkeyboard}", "hg-downkeyboard-standard")
  } else {
    keyboard.setOptions({
      ...languageLayout,
      layoutName: "default"
    })
    keyboard.addButtonTheme("{downkeyboard}", "hg-downkeyboard-standard")
    updateShiftLayout()
  }
}

// enterkeyhint wins, otherwise a newline in multi-line fields, "go" in forms (Enter submits them) and a plain Enter
function getEnterLabel(element) {
  const hint = (element?.getAttribute('enterkeyhint') || '').toLowerCase()
  if (enterKeyLabels[hint]) {
    return enterKeyLabels[hint]
  }
  if (!element || element.isContentEditable || element.tagName === 'TEXTAREA') {
    return enterKeyLabels.enter
  }
  return element.form || element.closest('form') ? enterKeyLabels.go : enterKeyLabels.enter
}

function updateShiftLayout() {
  keyboard.setOptions({
    layoutName: isShiftLayoutActive() ? "shift" : "default"
  });
  if (lockPressed) {
    keyboard.addButtonTheme("{lock}", "vk-button-pressed")
  } else {
    keyboard.removeButtonTheme("{lock}", "vk-button-pressed")
  }
  if (shiftPressed) {
    keyboard.addButtonTheme("{shift}", "vk-button-pressed")
  } else {
    keyboard.removeButtonTheme("{shift}", "vk-button-pressed")
  }
}
