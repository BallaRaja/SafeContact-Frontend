// client/src/utils/encryption.js
// Modern, secure, zero-dependency client-side encryption using Web Crypto API
// Recommended for: sensitive fields, auth tokens, small payloads, zero-knowledge features

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/**
 * Generates a new AES-GCM key (you usually do this once and store in IndexedDB / derive from password)
 * @returns {Promise<CryptoKey>}
 */
export async function generateKey() {
  return crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,                        // extractable = true if you need to export it
    ["encrypt", "decrypt"]
  );
}

/**
 * Encrypt string → base64 ciphertext (with IV prepended)
 * @param {string} plainText
 * @param {CryptoKey} key
 * @returns {Promise<string>} base64 string
 */
export async function encrypt(plainText, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV is standard for AES-GCM

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(plainText)
  );

  // Combine IV + ciphertext → base64
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encrypted), iv.length);

  return btoa(String.fromCharCode(...combined));
}

/**
 * Decrypt base64 ciphertext (expects IV prepended)
 * @param {string} base64Cipher
 * @param {CryptoKey} key
 * @returns {Promise<string>}
 */
export async function decrypt(base64Cipher, key) {
  const combined = Uint8Array.from(atob(base64Cipher), c => c.charCodeAt(0));

  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );

  return decoder.decode(decrypted);
}

// Optional: derive key from password (PBKDF2) – good for "remember me" style encryption
export async function deriveKeyFromPassword(password, saltBase64 = null) {
  const salt = saltBase64
    ? Uint8Array.from(atob(saltBase64), c => c.charCodeAt(0))
    : crypto.getRandomValues(new Uint8Array(16));

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits", "deriveKey"]
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 600000,           // OWASP 2023+ recommendation
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );

  return { key, saltBase64: btoa(String.fromCharCode(...salt)) };
}