// Zero-login cryptographic ownership & end-to-end encrypted gift letters (Web Crypto API)

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // No ambiguous 0/O/1/I
const PBKDF2_ITERATIONS = 100000;

export function generateOwnerCode(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]);
  return `${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8, 12).join('')}`;
}

export function normalizeOwnerCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

// Deterministic SHA-256 hash used as the document key in /codeIndex (requires exact secret code, prevents enumeration)
export async function computeCodeLookupHash(ownerCode: string): Promise<string> {
  const data = new TextEncoder().encode(`firnote-lookup-v1:${normalizeOwnerCode(ownerCode)}`);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buf = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKeyFromCode(
  ownerCode: string,
  salt: Uint8Array<ArrayBuffer>
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(normalizeOwnerCode(ownerCode)),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export interface TreeKeyBundle {
  publicKey: string; // Base64 SPKI
  encryptedPrivateKey: string; // "salt:iv:ciphertext" base64
  privateKey: CryptoKey;
}

export async function generateTreeKeyBundle(ownerCode: string): Promise<TreeKeyBundle> {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'decrypt']
  );

  const spki = new Uint8Array(await crypto.subtle.exportKey('spki', keyPair.publicKey));
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', keyPair.privateKey));

  const salt = new Uint8Array(new ArrayBuffer(16));
  const iv = new Uint8Array(new ArrayBuffer(12));
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);

  const aesKey = await deriveAesKeyFromCode(ownerCode, salt);
  const encryptedPkcs8 = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, pkcs8)
  );

  return {
    publicKey: bytesToBase64(spki),
    encryptedPrivateKey: `${bytesToBase64(salt)}.${bytesToBase64(iv)}.${bytesToBase64(encryptedPkcs8)}`,
    privateKey: keyPair.privateKey,
  };
}

export async function unlockPrivateKeyWithCode(
  ownerCode: string,
  encryptedPrivateKey: string
): Promise<CryptoKey> {
  const parts = encryptedPrivateKey.split('.');
  if (parts.length !== 3) {
    throw new Error('This tree key appears corrupted.');
  }
  const [saltB64, ivB64, ctB64] = parts;
  const salt = base64ToBytes(saltB64);
  const iv = base64ToBytes(ivB64);
  const ct = base64ToBytes(ctB64);

  const aesKey = await deriveAesKeyFromCode(ownerCode, salt);
  let pkcs8Buffer: ArrayBuffer;
  try {
    pkcs8Buffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, ct);
  } catch {
    throw new Error('Incorrect secret owner code. Double-check the characters and try again.');
  }

  return crypto.subtle.importKey(
    'pkcs8',
    pkcs8Buffer,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['decrypt']
  );
}

export interface SecretLetterPayload {
  senderName: string;
  wishWord: string;
  message: string;
}

// Hybrid RSA-OAEP-2048 + AES-GCM-256 encryption so letters of any length remain strictly private
export async function encryptLetter(
  publicKeyB64: string,
  payload: SecretLetterPayload
): Promise<string> {
  const spkiBytes = base64ToBytes(publicKeyB64);
  const publicKey = await crypto.subtle.importKey(
    'spki',
    spkiBytes,
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['encrypt']
  );

  const aesKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const rawAesKey = await crypto.subtle.exportKey('raw', aesKey);
  const iv = new Uint8Array(new ArrayBuffer(12));
  crypto.getRandomValues(iv);

  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  const encryptedMessage = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plaintext)
  );
  const encryptedAesKey = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, publicKey, rawAesKey)
  );

  return `${bytesToBase64(encryptedAesKey)}.${bytesToBase64(iv)}.${bytesToBase64(encryptedMessage)}`;
}

export async function decryptLetter(
  privateKey: CryptoKey,
  ciphertext: string
): Promise<SecretLetterPayload> {
  const parts = ciphertext.split('.');
  if (parts.length !== 3) {
    throw new Error('Unable to read encrypted letter format.');
  }
  const [encKeyB64, ivB64, encMsgB64] = parts;
  const encKey = base64ToBytes(encKeyB64);
  const iv = base64ToBytes(ivB64);
  const encMsg = base64ToBytes(encMsgB64);

  const rawAesKey = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, privateKey, encKey);
  const aesKey = await crypto.subtle.importKey('raw', rawAesKey, { name: 'AES-GCM' }, false, ['decrypt']);
  const plaintextBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, encMsg);
  const parsed = JSON.parse(new TextDecoder().decode(plaintextBuf));
  return {
    senderName: String(parsed.senderName || 'Friend'),
    wishWord: String(parsed.wishWord || ''),
    message: String(parsed.message || ''),
  };
}
