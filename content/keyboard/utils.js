
export function triggerFormSubmit(el) {
    const form = el?.form || el?.closest?.('form');

    if (form) {
        // Preferred: triggers real submit event
        if (typeof form.requestSubmit === 'function') {
            form.requestSubmit();
        } else {
            // Fallback for older browsers (use a fake submit button)
            const tempBtn = document.createElement('button');
            tempBtn.type = 'submit';
            tempBtn.style.display = 'none';
            form.appendChild(tempBtn);
            tempBtn.click();
            form.removeChild(tempBtn);
        }
        return true;
    }
    return false;
}

export function triggerElementAction(el) {
    if (typeof el?.click === 'function') {
        el.click();
    }
}

export function isVisible(el) {
    const style = window.getComputedStyle(el);
    return (
        !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) &&
        style.visibility !== 'hidden' &&
        style.display !== 'none' &&
        parseFloat(style.opacity) > 0
    );
}

// The parent element, or the host when the element is the top of a shadow root
export function getComposedParent(element) {
    return element.parentElement || element.getRootNode?.()?.host || null;
}

const namedKeys = {
    Enter: { code: 'Enter', keyCode: 13 },
    Tab: { code: 'Tab', keyCode: 9 },
    Backspace: { code: 'Backspace', keyCode: 8 },
    Delete: { code: 'Delete', keyCode: 46 },
    ' ': { code: 'Space', keyCode: 32 }
};

function getKeyInfo(key) {
    if (namedKeys[key]) {
        return namedKeys[key];
    }
    if (/^[a-z]$/i.test(key)) {
        return { code: 'Key' + key.toUpperCase(), keyCode: key.toUpperCase().charCodeAt(0) };
    }
    if (/^[0-9]$/.test(key)) {
        return { code: 'Digit' + key, keyCode: key.charCodeAt(0) };
    }
    return { code: '', keyCode: 0 };
}

// Dispatches a real KeyboardEvent. Returns false if a listener called preventDefault().
export function dispatchKeyEvent(element, type, key, shiftKey = false) {
    const info = getKeyInfo(key);
    const charCode = type === 'keypress' ? (key === 'Enter' ? 13 : key.charCodeAt(0)) : 0;
    const keyCode = type === 'keypress' ? charCode : info.keyCode;
    const event = new KeyboardEvent(type, {
        key, code: info.code, keyCode, which: keyCode, charCode, shiftKey,
        bubbles: true, cancelable: true, composed: true
    });
    // Not every browser takes the legacy fields from the init dictionary
    if (event.keyCode !== keyCode || event.charCode !== charCode) {
        Object.defineProperties(event, {
            keyCode: { get: () => keyCode },
            which: { get: () => keyCode },
            charCode: { get: () => charCode }
        });
    }
    return element.dispatchEvent(event);
}

// Sets the value through the native setter, so frameworks that track the value (React) see the change
export function setNativeValue(element, value) {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')?.set;
    if (setter) {
        setter.call(element, value);
    } else {
        element.value = value;
    }
    element.dispatchEvent(new Event('input', { bubbles: true }));
}

// Black or white, whichever is easier to read on the colour (#rgb, #rrggbb, rgb() or rgba()); null for other formats
export function readableTextColor(color) {
    const value = String(color).trim();
    let rgb = null;
    const hex = value.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
    if (hex) {
        const digits = hex[1].length <= 4 ? [...hex[1]].map(d => d + d) : hex[1].match(/../g);
        rgb = digits.slice(0, 3).map(d => parseInt(d, 16));
    }
    const fn = value.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
    if (fn) {
        rgb = fn.slice(1, 4).map(Number);
    }
    if (!rgb) {
        return null;
    }
    // Relative luminance (WCAG): black text from 0.2 on, white near the tie (~0.18), as on most accent colours
    const [r, g, b] = rgb.map(c => {
        c /= 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? '#000' : '#fff';
}
