import {languageLayouts, resolveLanguage} from '../keyboard/layouts'

// Saves options to chrome.storage
function save_options() {
    const language = document.getElementById('keyboard-layout').value;
    const theme = document.getElementById('keyboard-theme').value;
    chrome.storage.sync.set({
        language: language,
        theme: theme
    }).then(() => {
        // Update status to let user know options were saved.
        const status = document.getElementById('save');
        status.textContent = "Options saved!";
        setTimeout(function() {
            status.textContent = 'Save';
        }, 2000);
    });
}

// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
function restore_options() {
    const languageNode = document.getElementById('keyboard-layout')
    for(const [value, layout] of Object.entries(languageLayouts)) {
        const option = document.createElement("option");
        option.value = value
        option.text = layout.label
        languageNode.appendChild(option)
    }

    chrome.storage.sync.get({
        language: 'english',
        theme: 'auto'
    }).then(items => {
        // Layouts that are gone fall back to English
        languageNode.value = resolveLanguage(items.language);
        document.getElementById('keyboard-theme').value = items.theme;
    });
}
document.addEventListener('DOMContentLoaded', restore_options);
document.getElementById('save').addEventListener('click', save_options);
