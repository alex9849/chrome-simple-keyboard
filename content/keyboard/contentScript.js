import {
  setKeyboardTheme,
  setLanguageLayout,
  setupKeyboard
} from './keyboardScript'

function setup() {
  chrome.storage.sync.get({
    language: 'english',
    theme: 'auto'
  }).then(item => {
    setLanguageLayout(item.language)
    setKeyboardTheme(item.theme)
  });
  // Saved options apply right away, also in open tabs
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') {
      return
    }
    if (changes.language) {
      setLanguageLayout(changes.language.newValue)
    }
    if (changes.theme) {
      setKeyboardTheme(changes.theme.newValue)
    }
  })
  setupKeyboard()
}

setup()
