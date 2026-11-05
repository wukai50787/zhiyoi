// Hex 编解码 / HTML 实体转义

export function hexEncode(text: string, uppercase = false): string {
  const bytes = new TextEncoder().encode(text);
  const hex = [...bytes].map(b => b.toString(16).padStart(2, '0')).join(' ');
  return uppercase ? hex.toUpperCase() : hex;
}

export function hexDecode(hex: string): string | null {
  const cleaned = hex.replace(/[\s,;]+/g, '');
  if (!/^[0-9a-fA-F]*$/.test(cleaned) || cleaned.length % 2 !== 0) return null;
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes[i / 2] = parseInt(cleaned.slice(i, i + 2), 16);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const HTML_ENTITIES_REVERSE: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
};

export function htmlEscape(text: string): string {
  return text.replace(/[&<>"']/g, ch => HTML_ENTITIES[ch]);
}

export function htmlUnescape(text: string): string {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&[a-z]+;?/gi, entity => HTML_ENTITIES_REVERSE[entity] ?? HTML_ENTITIES_REVERSE[entity + ';'] ?? entity);
}
