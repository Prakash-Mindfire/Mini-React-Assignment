const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
require('@testing-library/jest-dom');

// crypto.randomUUID polyfill for jsdom
Object.defineProperty(global, 'crypto', {
    value: {
        randomUUID: () => Math.random().toString(36).slice(2) + Date.now().toString(36),
        getRandomValues: (arr) => {
            for (let i = 0; i < arr.length; i++) {
                arr[i] = Math.floor(Math.random() * 256);
            }
            return arr;
        },
    },
});
