/**
 * Encode string to Base64
 */
export function encodeBase64(text: string): string {
    return btoa(encodeURIComponent(text))
}

/**
 * Decode Base64 to string
 */
export function decodeBase64(encoded: string): string {
    return decodeURIComponent(atob(encoded))
}

/**
 * Simple XOR encrypt/decrypt (for basic obfuscation, not secure encryption)
 */
export function xorEncrypt(text: string, key: string): string {
    let result = ''
    for (let i = 0; i < text.length; i++) {
        result += String.fromCharCode(
            text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
        )
    }
    return btoa(result)
}

export function xorDecrypt(encoded: string, key: string): string {
    const text = atob(encoded)
    let result = ''
    for (let i = 0; i < text.length; i++) {
        result += String.fromCharCode(
            text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
        )
    }
    return result
}

/**
 * AES encryption using Web Crypto API
 */
export async function aesEncrypt(
    text: string,
    password: string
): Promise<string> {
    const encoder = new TextEncoder()
    const data = encoder.encode(text)

    // Derive key from password
    const keyMaterial = await crypto.subtle.importKey(
        'raw',
        encoder.encode(password),
        'PBKDF2',
        false,
        ['deriveBits', 'deriveKey']
    )

    const salt = crypto.getRandomValues(new Uint8Array(16))
    const iv = crypto.getRandomValues(new Uint8Array(12))

    const key = await crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt,
            iterations: 100000,
            hash: 'SHA-256',
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt']
    )

    const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        data
    )

    // Combine salt + iv + encrypted data
    const combined = new Uint8Array(
        salt.length + iv.length + encrypted.byteLength
    )
    combined.set(salt, 0)
    combined.set(iv, salt.length)
    combined.set(new Uint8Array(encrypted), salt.length + iv.length)

    return btoa(String.fromCharCode(...combined))
}

/**
 * AES decryption using Web Crypto API
 */
export async function aesDecrypt(
    encryptedText: string,
    password: string
): Promise<string> {
    const encoder = new TextEncoder()
    const decoder = new TextDecoder()

    const combined = Uint8Array.from(atob(encryptedText), (c) =>
        c.charCodeAt(0)
    )

    const salt = combined.slice(0, 16)
    const iv = combined.slice(16, 28)
    const data = combined.slice(28)

    const keyMaterial = await crypto.subtle.importKey(
        'raw',
        encoder.encode(password),
        'PBKDF2',
        false,
        ['deriveBits', 'deriveKey']
    )

    const key = await crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt,
            iterations: 100000,
            hash: 'SHA-256',
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt']
    )

    const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        data
    )

    return decoder.decode(decrypted)
}

/**
 * Generate a random string (useful for keys, tokens)
 */
export function generateRandomString(length: number): string {
    const chars =
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    const array = crypto.getRandomValues(new Uint8Array(length))
    return Array.from(array, (byte) => chars[byte % chars.length]).join('')
}

/**
 * Hash a string using SHA-256
 */
export async function hashSHA256(text: string): Promise<string> {
    const encoder = new TextEncoder()
    const data = encoder.encode(text)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}
