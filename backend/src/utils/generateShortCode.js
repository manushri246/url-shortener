const { customAlphabet } = require('nanoid');

// Base62 alphabet: numbers, uppercase and lowercase english letters
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

// Generates a random base62 short code of length 7
const generateShortCode = customAlphabet(alphabet, 7);

module.exports = generateShortCode;
