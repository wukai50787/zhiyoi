import CryptoJS from 'crypto-js';

export function base64Encode(text: string): string {
  try {
    return btoa(unescape(encodeURIComponent(text)));
  } catch {
    return '';
  }
}

export function base64Decode(text: string): string {
  try {
    return decodeURIComponent(escape(atob(text)));
  } catch {
    return '';
  }
}

export function urlEncode(text: string): string {
  return encodeURIComponent(text);
}

export function urlDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return '';
  }
}

export function unicodeEncode(text: string): string {
  return text.replace(/[\u007f-\uffff]/g, (char) => 
    '\\u' + ('0000' + char.charCodeAt(0).toString(16)).slice(-4)
  );
}

export function unicodeDecode(text: string): string {
  return text.replace(/\\u([\d\w]{4})/gi, (_match, grp) => 
    String.fromCharCode(parseInt(grp, 16))
  );
}

export function md5(text: string): string {
  return CryptoJS.MD5(text).toString();
}

export function sha1(text: string): string {
  return CryptoJS.SHA1(text).toString();
}

export function sha256(text: string): string {
  return CryptoJS.SHA256(text).toString();
}

export function sha512(text: string): string {
  return CryptoJS.SHA512(text).toString();
}

export type HashType = 'md5' | 'sha1' | 'sha256' | 'sha512';

export function hash(text: string, type: HashType): string {
  switch (type) {
    case 'md5': return md5(text);
    case 'sha1': return sha1(text);
    case 'sha256': return sha256(text);
    case 'sha512': return sha512(text);
    default: return '';
  }
}

// CRC32（查表法）
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let crc = 0xffffffff;
  for (const b of bytes) {
    crc = CRC32_TABLE[(crc ^ b) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

export type HmacType = 'md5' | 'sha1' | 'sha256' | 'sha512';

export function hmac(text: string, key: string, type: HmacType): string {
  switch (type) {
    case 'md5': return CryptoJS.HmacMD5(text, key).toString();
    case 'sha1': return CryptoJS.HmacSHA1(text, key).toString();
    case 'sha256': return CryptoJS.HmacSHA256(text, key).toString();
    case 'sha512': return CryptoJS.HmacSHA512(text, key).toString();
    default: return '';
  }
}

/** AES 加密（口令派生密钥，OpenSSL 兼容格式，输出 Base64） */
export function aesEncrypt(text: string, passphrase: string): string {
  return CryptoJS.AES.encrypt(text, passphrase).toString();
}

/** AES 解密；密钥错误或密文非法时返回 null */
export function aesDecrypt(ciphertext: string, passphrase: string): string | null {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext.trim(), passphrase);
    const text = bytes.toString(CryptoJS.enc.Utf8);
    return text || null;
  } catch {
    return null;
  }
}
