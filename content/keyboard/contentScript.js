import {
  setLanguageLayout,
  setupKeyboard
} from './keyboardScript'

function setup() {
  chrome.storage.sync.get({
    language: 'english',
  }).then(item => {
    setLanguageLayout(item.language)
  });
  // Saved options apply right away, also in open tabs
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') {
      return
    }
    if (changes.language) {
      setLanguageLayout(changes.language.newValue)
    }
  })
  setupKeyboard()
}

setup()
