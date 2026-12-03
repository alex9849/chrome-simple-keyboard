// Colours of the dark theme, chosen with theme="dark" or by the system when no theme is set
const dark = `
    --vk-bg: #202124;
    --vk-key: #3c4043;
    --vk-key-active: #5f6368;
    --vk-key-border: #17181a;
    --vk-key-text: #e8eaed;
    --vk-fn-key: #55585d;
    --vk-fn-key-active: #6e7176;
    --vk-hint: #9aa0a6;
    --vk-popup: #3c4043;
    --vk-shadow: rgba(0, 0, 0, .6);
`

// The keyboard lives in a shadow root, so these styles neither leak into the page nor pick up page styles.
// The colours are custom properties on the host: "all" doesn't reset them, and a page rule for the
// virtual-keyboard element wins over these defaults.
export default `
:host {
    all: initial !important;
    display: contents !important;
    --vk-bg: #e8eaed;
    --vk-key: #fff;
    --vk-key-active: #d2d5da;
    --vk-key-border: #aeb3b9;
    --vk-key-text: #202124;
    --vk-fn-key: #cdd1d6;
    --vk-fn-key-active: #b9bec5;
    --vk-hint: #70757a;
    --vk-popup: #fff;
    --vk-shadow: rgba(0, 0, 0, .3);
    --vk-accent: #1a73e8;
    --vk-accent-text: #fff;
}

:host([theme="dark"]) {${dark}}

@media (prefers-color-scheme: dark) {
    :host(:not([theme="light"])) {${dark}}
}

.hg-theme-default {
    background-color: transparent;
    border-radius: 5px;
    box-sizing: border-box;
    font-family: HelveticaNeue-Light, Helvetica Neue Light, Helvetica Neue, Helvetica, Arial, Lucida Grande, sans-serif;
    overflow: hidden;
    padding: 5px;
    touch-action: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    user-select: none;
    width: 100%
}

.hg-theme-default .hg-button span, .hg-theme-default .hg-button span svg {
    pointer-events: none
}

.hg-theme-default button.hg-button {
    border-width: 0;
    font-size: inherit;
    outline: 0
}


.hg-theme-default .hg-row {
    display: flex
}

.hg-theme-default .hg-row:not(:last-child) {
    margin-bottom: 5px
}

.hg-theme-default .hg-row .hg-button-container, .hg-theme-default .hg-row .hg-button:not(:last-child) {
    margin-right: 5px
}

.hg-theme-default .hg-row > div:last-child {
    margin-right: 0
}

.hg-theme-default .hg-row .hg-button-container {
    display: flex
}

.hg-theme-default .hg-button {
    /* The width comes from flex-grow: characters 1, function keys their share of the row */
    flex: 1 1 0;
    min-width: 0;
    position: relative;
    align-items: center;
    background: var(--vk-key);
    border-bottom: 1px solid var(--vk-key-border);
    border-radius: 6px;
    box-sizing: border-box;
    cursor: pointer;
    display: flex;
    height: var(--vk-key-height, 40px);
    justify-content: center;
    padding: 2px;
    color: var(--vk-key-text);
    font-size: calc(var(--vk-key-height, 40px) * 0.42);
}

.hg-theme-default .hg-button.hg-activeButton {
    background: var(--vk-key-active)
}

.hg-theme-default .hg-button.vk-fn {
    background: var(--vk-fn-key);
    font-size: calc(var(--vk-key-height, 40px) * 0.36);
}

.hg-theme-default .hg-button.vk-fn.hg-activeButton {
    background: var(--vk-fn-key-active);
}

.hg-theme-default .hg-button.vk-enter {
    background: var(--vk-accent);
    color: var(--vk-accent-text);
}

.hg-theme-default .hg-button.vk-spacer {
    visibility: hidden;
}

/* One capital: a light key with a filled arrow; caps lock: the accent colour and a bar under the arrow */
.hg-theme-default .hg-button.vk-shift-once {
    background: var(--vk-key);
    color: var(--vk-key-text);
}

.hg-theme-default .hg-button.vk-shift-lock {
    background: var(--vk-accent);
    color: var(--vk-accent-text);
}

.hg-theme-default .hg-button.vk-shift-lock::after {
    content: "";
    position: absolute;
    bottom: 6px;
    left: 50%;
    width: 18px;
    margin-left: -9px;
    height: 3px;
    border-radius: 2px;
    background: var(--vk-accent-text);
}

.vk-hint {
    position: absolute;
    top: 2px;
    right: 6px;
    font-size: calc(var(--vk-key-height, 40px) * 0.24);
    color: var(--vk-hint);
    line-height: 1.2;
}

.vk-icon {
    width: calc(var(--vk-key-height, 40px) * 0.6);
    height: calc(var(--vk-key-height, 40px) * 0.6);
}

/* Long-press options above the key */
.vk-popup {
    position: absolute;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    max-width: calc(100% - 8px);
    box-sizing: border-box;
    gap: 2px;
    padding: 4px;
    background: var(--vk-popup);
    border-radius: 8px;
    box-shadow: 0 2px 10px var(--vk-shadow);
}

.vk-popup-item {
    min-width: calc(var(--vk-key-height, 40px) * 0.85);
    height: var(--vk-key-height, 40px);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: calc(var(--vk-key-height, 40px) * 0.45);
    border-radius: 6px;
    color: var(--vk-key-text);
}

.vk-popup-item.vk-selected {
    background: var(--vk-accent);
    color: var(--vk-accent-text);
}

#virtual-keyboard {
    /* Four rows of keys take up to ~40% of the screen height */
    --vk-key-height: clamp(40px, calc((min(40vh, 340px) - 36px) / 4), 64px);
    direction: ltr;
    font-family: HelveticaNeue-Light, Helvetica Neue Light, Helvetica Neue, Helvetica, Arial, Lucida Grande, sans-serif;
    -webkit-tap-highlight-color: transparent;
    top: unset;
    bottom: 0;
    border-radius: 10px 10px 0 0;

    box-sizing: border-box !important;
    position: fixed;
    z-index: 20000;
    width: 100%;
    max-width: 1100px;
    background: var(--vk-bg);
    box-shadow: 0 0 20px -8px var(--vk-shadow);
    padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
    left: 0;
    right: 0;
    margin: auto;
}

#virtual-keyboard.vk-numeric {
    max-width: 520px;
}

@media (max-width: 600px) {
    #virtual-keyboard {
        padding-left: 2px;
        padding-right: 2px;
    }

    #virtual-keyboard .hg-theme-default {
        padding: 3px;
    }

    #virtual-keyboard .hg-theme-default .hg-row:not(:last-child) {
        margin-bottom: 4px;
    }

    #virtual-keyboard .hg-theme-default .hg-row .hg-button:not(:last-child) {
        margin-right: 3px;
    }

    .vk-hint {
        right: 3px;
    }
}

#virtual-keyboard .keyboard-wrapper {
    position: relative;
    background: inherit;
    width: 100%;
    display: -webkit-box;
    display: -webkit-flex;
    display: -ms-flexbox;
    display: flex;
    -webkit-flex-wrap: wrap;
    -ms-flex-wrap: wrap;
    flex-wrap: wrap;
    -webkit-box-orient: horizontal;
    -webkit-box-direction: normal;
    -webkit-flex-direction: row;
    -ms-flex-direction: row;
    flex-direction: row;

    box-sizing: border-box !important;
}

#keyboard-toggler {
    position: fixed;
    width: clamp(40px, 4vw, 64px);
    height: clamp(40px, 4vw, 64px);
    bottom: 10px;
    right: 10px;
    border-radius: 50%;
    background: #ffffff9e;
    box-shadow: 0 0 10px rgba(0,0,0,.2);
    z-index: 20001;
    cursor: pointer;
    background-image: url("data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4NCjwhLS0gR2VuZXJhdG9yOiBBZG9iZSBJbGx1c3RyYXRvciAxNS4wLjAsIFNWRyBFeHBvcnQgUGx1Zy1JbiAuIFNWRyBWZXJzaW9uOiA2LjAwIEJ1aWxkIDApICAtLT4NCjwhRE9DVFlQRSBzdmcgUFVCTElDICItLy9XM0MvL0RURCBTVkcgMS4xLy9FTiIgImh0dHA6Ly93d3cudzMub3JnL0dyYXBoaWNzL1NWRy8xLjEvRFREL3N2ZzExLmR0ZCI+DQo8c3ZnIHZlcnNpb249IjEuMSIgaWQ9IkxheWVyXzJfMV8iIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHg9IjBweCIgeT0iMHB4Ig0KCSB3aWR0aD0iMTQ2Ljk4cHgiIGhlaWdodD0iOTcuODM4cHgiIHZpZXdCb3g9IjAgMCAxNDYuOTggOTcuODM4IiBlbmFibGUtYmFja2dyb3VuZD0ibmV3IDAgMCAxNDYuOTggOTcuODM4IiB4bWw6c3BhY2U9InByZXNlcnZlIj4NCjxnPg0KCTxkZWZzPg0KCQk8cmVjdCBpZD0iU1ZHSURfMV8iIHg9IjE1LjU3MiIgeT0iMjMuNjAxIiB3aWR0aD0iMTE0LjAyMSIgaGVpZ2h0PSI1NC42OTEiLz4NCgk8L2RlZnM+DQoJPGNsaXBQYXRoIGlkPSJTVkdJRF8yXyI+DQoJCTx1c2UgeGxpbms6aHJlZj0iI1NWR0lEXzFfIiAgb3ZlcmZsb3c9InZpc2libGUiLz4NCgk8L2NsaXBQYXRoPg0KCTxwYXRoIGNsaXAtcGF0aD0idXJsKCNTVkdJRF8yXykiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzIwMjIxRCIgc3Ryb2tlLXdpZHRoPSIxLjgiIGQ9Ik0xOS43MTIsMjQuNTAxYzAsMC0zLjI0LDAtMy4yNCwzLjI0djQ2LjQxDQoJCWMwLDAsMCwzLjI0LDMuMjQsMy4yNGgxMDUuNzQxYzAsMCwzLjI0LDAsMy4yNC0zLjI0di00Ni40MWMwLDAsMC0zLjI0LTMuMjQtMy4yNEgxOS43MTJ6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTQzLjYxNCw2My4wNTdjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoNTcuNjYyDQoJCWMwLDAsMC42NDgsMCwwLjY0OC0wLjY0OHYtNS42MjRjMCwwLDAtMC42NDctMC42NDgtMC42NDdINDMuNjE0eiIvPg0KCTxwYXRoIGNsaXAtcGF0aD0idXJsKCNTVkdJRF8yXykiIGZpbGw9IiMyMDIyMUQiIGQ9Ik0xMDYuMDMxLDYzLjA1N2MwLDAtMC42NDgsMC0wLjY0OCwwLjY0N3Y1LjYyNGMwLDAsMCwwLjY0OCwwLjY0OCwwLjY0OGgxNC44NQ0KCQljMCwwLDAuNjQ4LDAsMC42NDgtMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ3LTAuNjQ4LTAuNjQ3SDEwNi4wMzF6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTI0LjE0Niw2My4wNTdjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoMTQuODUNCgkJYzAsMCwwLjY0OCwwLDAuNjQ4LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0OC0wLjY0N0gyNC4xNDZ6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTU0LjEzMiw1Mi42NzdjMCwwLTAuNjQ3LDAtMC42NDcsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDcsMC42NDhoNS42MjQNCgkJYzAsMCwwLjY0OCwwLDAuNjQ4LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0OC0wLjY0N0g1NC4xMzJ6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTQzLjc1Miw1Mi42NzdjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoNS42MjQNCgkJYzAsMCwwLjY0NywwLDAuNjQ3LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0Ny0wLjY0N0g0My43NTJ6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTI0LjE0Niw1Mi42NzdjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoMTQuODUNCgkJYzAsMCwwLjY0OCwwLDAuNjQ4LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0OC0wLjY0N0gyNC4xNDZ6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTY0LjUxMiw1Mi42NzdjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoNS42MjQNCgkJYzAsMCwwLjY0NywwLDAuNjQ3LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0Ny0wLjY0N0g2NC41MTJ6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTc0Ljg5Miw1Mi42NzdjMCwwLTAuNjQ3LDAtMC42NDcsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDcsMC42NDhoNS42MjQNCgkJYzAsMCwwLjY0OCwwLDAuNjQ4LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0OC0wLjY0N0g3NC44OTJ6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTg1LjI3MSw1Mi42NzdjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoNS42MjQNCgkJYzAsMCwwLjY0NywwLDAuNjQ3LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0Ny0wLjY0N0g4NS4yNzF6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTk1LjY1MSw1Mi42NzdjMCwwLTAuNjQ3LDAtMC42NDcsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDcsMC42NDhoNS42MjQNCgkJYzAsMCwwLjY0OCwwLDAuNjQ4LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0OC0wLjY0N0g5NS42NTF6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTEwNi4wMzEsNTIuNjc3YzAsMC0wLjY0OCwwLTAuNjQ4LDAuNjQ3djUuNjI0YzAsMCwwLDAuNjQ4LDAuNjQ4LDAuNjQ4aDE0Ljk4OQ0KCQljMCwwLDAuNjQ3LDAsMC42NDctMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ3LTAuNjQ3LTAuNjQ3SDEwNi4wMzF6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTQ5LjUxOSw0Mi4yOTdjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoNS42MjQNCgkJYzAsMCwwLjY0OCwwLDAuNjQ4LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0OC0wLjY0N0g0OS41MTl6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTM5LjEzOSw0Mi4yOTdjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoNS42MjQNCgkJYzAsMCwwLjY0OCwwLDAuNjQ4LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0Ny0wLjY0OC0wLjY0N0gzOS4xMzl6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTI0LjE0Niw0Mi4yOTdjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDd2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoMTAuMjM3DQoJCWMwLDAsMC42NDgsMCwwLjY0OC0wLjY0OHYtNS42MjRjMCwwLDAtMC42NDctMC42NDgtMC42NDdIMjQuMTQ2eiIvPg0KCTxwYXRoIGNsaXAtcGF0aD0idXJsKCNTVkdJRF8yXykiIGZpbGw9IiMyMDIyMUQiIGQ9Ik01OS44OTgsNDIuMjk3YzAsMC0wLjY0OCwwLTAuNjQ4LDAuNjQ3djUuNjI0YzAsMCwwLDAuNjQ4LDAuNjQ4LDAuNjQ4aDUuNjI0DQoJCWMwLDAsMC42NDgsMCwwLjY0OC0wLjY0OHYtNS42MjRjMCwwLDAtMC42NDctMC42NDgtMC42NDdINTkuODk4eiIvPg0KCTxwYXRoIGNsaXAtcGF0aD0idXJsKCNTVkdJRF8yXykiIGZpbGw9IiMyMDIyMUQiIGQ9Ik03MC4yNzgsNDIuMjk3YzAsMC0wLjY0NywwLTAuNjQ3LDAuNjQ3djUuNjI0YzAsMCwwLDAuNjQ4LDAuNjQ3LDAuNjQ4aDUuNjI0DQoJCWMwLDAsMC42NDgsMCwwLjY0OC0wLjY0OHYtNS42MjRjMCwwLDAtMC42NDctMC42NDgtMC42NDdINzAuMjc4eiIvPg0KCTxwYXRoIGNsaXAtcGF0aD0idXJsKCNTVkdJRF8yXykiIGZpbGw9IiMyMDIyMUQiIGQ9Ik04MC42NTgsNDIuMjk3YzAsMC0wLjY0OCwwLTAuNjQ4LDAuNjQ3djUuNjI0YzAsMCwwLDAuNjQ4LDAuNjQ4LDAuNjQ4aDUuNjI0DQoJCWMwLDAsMC42NDcsMCwwLjY0Ny0wLjY0OHYtNS42MjRjMCwwLDAtMC42NDctMC42NDctMC42NDdIODAuNjU4eiIvPg0KCTxwYXRoIGNsaXAtcGF0aD0idXJsKCNTVkdJRF8yXykiIGZpbGw9IiMyMDIyMUQiIGQ9Ik05MS4wMzgsNDIuMjk3YzAsMC0wLjY0NywwLTAuNjQ3LDAuNjQ3djUuNjI0YzAsMCwwLDAuNjQ4LDAuNjQ3LDAuNjQ4aDUuNjI0DQoJCWMwLDAsMC42NDgsMCwwLjY0OC0wLjY0OHYtNS42MjRjMCwwLDAtMC42NDctMC42NDgtMC42NDdIOTEuMDM4eiIvPg0KCTxwYXRoIGNsaXAtcGF0aD0idXJsKCNTVkdJRF8yXykiIGZpbGw9IiMyMDIyMUQiIGQ9Ik0xMDEuNDE4LDQyLjI5N2MwLDAtMC42NDgsMC0wLjY0OCwwLjY0N3Y1LjYyNGMwLDAsMCwwLjY0OCwwLjY0OCwwLjY0OGg1LjYyNA0KCQljMCwwLDAuNjQ3LDAsMC42NDctMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ3LTAuNjQ3LTAuNjQ3SDEwMS40MTh6Ii8+DQoJPHBhdGggY2xpcC1wYXRoPSJ1cmwoI1NWR0lEXzJfKSIgZmlsbD0iIzIwMjIxRCIgZD0iTTExMS43OTgsNDIuMjk3YzAsMC0wLjY0NywwLTAuNjQ3LDAuNjQ3djUuNjI0YzAsMCwwLDAuNjQ4LDAuNjQ3LDAuNjQ4aDkuMjIyDQoJCWMwLDAsMC42NDgsMCwwLjY0OC0wLjY0OHYtNS42MjRjMCwwLDAtMC42NDctMC42NDgtMC42NDdIMTExLjc5OHoiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNNzQuNjM1LDMxLjkxNmMwLDAtMC42NDcsMC0wLjY0NywwLjY0OHY1LjYyNGMwLDAsMCwwLjY0OCwwLjY0NywwLjY0OGg1LjYyNQ0KCQljMCwwLDAuNjQ3LDAsMC42NDctMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ4LTAuNjQ3LTAuNjQ4SDc0LjYzNXoiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNNjQuNTM3LDMxLjkxNmMwLDAtMC42NDcsMC0wLjY0NywwLjY0OHY1LjYyNGMwLDAsMCwwLjY0OCwwLjY0NywwLjY0OGg1LjYyNQ0KCQljMCwwLDAuNjQ3LDAsMC42NDctMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ4LTAuNjQ3LTAuNjQ4SDY0LjUzN3oiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNNTQuNDM5LDMxLjkxNmMwLDAtMC42NDgsMC0wLjY0OCwwLjY0OHY1LjYyNGMwLDAsMCwwLjY0OCwwLjY0OCwwLjY0OGg1LjYyNA0KCQljMCwwLDAuNjQ3LDAsMC42NDctMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ4LTAuNjQ3LTAuNjQ4SDU0LjQzOXoiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNNDQuMzQyLDMxLjkxNmMwLDAtMC42NDgsMC0wLjY0OCwwLjY0OHY1LjYyNGMwLDAsMCwwLjY0OCwwLjY0OCwwLjY0OGg1LjYyNA0KCQljMCwwLDAuNjQ3LDAsMC42NDctMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ4LTAuNjQ3LTAuNjQ4SDQ0LjM0MnoiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNMzQuMjQ0LDMxLjkxNmMwLDAtMC42NDgsMC0wLjY0OCwwLjY0OHY1LjYyNGMwLDAsMCwwLjY0OCwwLjY0OCwwLjY0OGg1LjYyNA0KCQljMCwwLDAuNjQ4LDAsMC42NDgtMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ4LTAuNjQ4LTAuNjQ4SDM0LjI0NHoiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNMjQuMTQ2LDMxLjkxNmMwLDAtMC42NDgsMC0wLjY0OCwwLjY0OHY1LjYyNGMwLDAsMCwwLjY0OCwwLjY0OCwwLjY0OGg1LjYyNA0KCQljMCwwLDAuNjQ4LDAsMC42NDgtMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ4LTAuNjQ4LTAuNjQ4SDI0LjE0NnoiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNODQuNzMzLDMxLjkxNmMwLDAtMC42NDcsMC0wLjY0NywwLjY0OHY1LjYyNGMwLDAsMCwwLjY0OCwwLjY0NywwLjY0OGg1LjYyNA0KCQljMCwwLDAuNjQ4LDAsMC42NDgtMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ4LTAuNjQ4LTAuNjQ4SDg0LjczM3oiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNOTQuODMyLDMxLjkxNmMwLDAtMC42NDgsMC0wLjY0OCwwLjY0OHY1LjYyNGMwLDAsMCwwLjY0OCwwLjY0OCwwLjY0OGg1LjYyMw0KCQljMCwwLDAuNjQ4LDAsMC42NDgtMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ4LTAuNjQ4LTAuNjQ4SDk0LjgzMnoiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNMTA0LjkzLDMxLjkxNmMwLDAtMC42NDgsMC0wLjY0OCwwLjY0OHY1LjYyNGMwLDAsMCwwLjY0OCwwLjY0OCwwLjY0OGg1LjYyMw0KCQljMCwwLDAuNjQ4LDAsMC42NDgtMC42NDh2LTUuNjI0YzAsMCwwLTAuNjQ4LTAuNjQ4LTAuNjQ4SDEwNC45M3oiLz4NCgk8cGF0aCBjbGlwLXBhdGg9InVybCgjU1ZHSURfMl8pIiBmaWxsPSIjMjAyMjFEIiBkPSJNMTE1LjAyNywzMS45MTZjMCwwLTAuNjQ4LDAtMC42NDgsMC42NDh2NS42MjRjMCwwLDAsMC42NDgsMC42NDgsMC42NDhoNS42MjQNCgkJYzAsMCwwLjY0NywwLDAuNjQ3LTAuNjQ4di01LjYyNGMwLDAsMC0wLjY0OC0wLjY0Ny0wLjY0OEgxMTUuMDI3eiIvPg0KPC9nPg0KPC9zdmc+DQo=");
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;

    transition: all 0.5s ease-in-out;
}

#keyboard-toggler.hidden {
    opacity: 0;
    visibility: hidden;
    transform: translateY(200%);
}
`
