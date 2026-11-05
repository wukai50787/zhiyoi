export function formatJSON(json: string, indent = 2): string {
  try {
    const obj = JSON.parse(json);
    return JSON.stringify(obj, null, indent);
  } catch (error) {
    throw new Error('Invalid JSON');
  }
}

export function compressJSON(json: string): string {
  try {
    const obj = JSON.parse(json);
    return JSON.stringify(obj);
  } catch (error) {
    throw new Error('Invalid JSON');
  }
}

export function validateJSON(json: string): { valid: boolean; error?: string } {
  try {
    JSON.parse(json);
    return { valid: true };
  } catch (error) {
    return { valid: false, error: formatJsonError(json, (error as Error).message) };
  }
}

// 将 JSON.parse 的错误信息增强为带行列号的中文提示
function formatJsonError(input: string, message: string): string {
  // Firefox: "... at line 2 column 5 ..."
  const lineColMatch = message.match(/line (\d+) column (\d+)/);
  if (lineColMatch) {
    return `${message}（第 ${lineColMatch[1]} 行，第 ${lineColMatch[2]} 列）`;
  }

  // Chrome/V8: "... at position 123"
  const posMatch = message.match(/position (\d+)/);
  if (posMatch) {
    const pos = parseInt(posMatch[1], 10);
    const before = input.slice(0, pos);
    const line = before.split('\n').length;
    const col = pos - before.lastIndexOf('\n');
    return `${message}（第 ${line} 行，第 ${col} 列）`;
  }

  // 新版 V8 不再附带 position：用逐行前缀解析定位出错行
  if (input.length <= 200_000) {
    const lines = input.split('\n');
    let prefix = '';
    for (let i = 0; i < lines.length; i++) {
      prefix += (i > 0 ? '\n' : '') + lines[i];
      // 前缀结构不完整（括号未闭合/字符串未结束）说明错误还在后面
      if (isIncompleteJson(prefix)) continue;
      try {
        JSON.parse(prefix);
      } catch {
        return `${message}（错误大约位于第 ${i + 1} 行）`;
      }
    }
  }

  return message;
}

// 判断 JSON 前缀是否结构不完整（处于字符串内或括号未闭合）
function isIncompleteJson(text: string): boolean {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (const ch of text) {
    if (escaped) { escaped = false; continue; }
    if (ch === '\\' && inString) { escaped = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === '{' || ch === '[') depth++;
    else if (ch === '}' || ch === ']') depth = Math.max(0, depth - 1);
  }
  return inString || depth > 0;
}

export function escapeJSON(json: string): string {
  return JSON.stringify(json).slice(1, -1);
}

export function unescapeJSON(json: string): string {
  try {
    return JSON.parse(`"${json}"`);
  } catch {
    return json;
  }
}

export function generateUUID(): string {
  return crypto.randomUUID();
}

export function generateRandomString(length: number, charset = 'alphanumeric'): string {
  const charsets: Record<string, string> = {
    alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    alpha: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    numeric: '0123456789',
    hex: '0123456789abcdef',
    binary: '01',
  };

  const chars = charsets[charset] || charsets.alphanumeric;
  return cryptoRandomPick(chars, length);
}

// 加密安全随机取字符，使用拒绝采样避免模偏置
export function cryptoRandomPick(charset: string, length: number): string {
  if (!charset || length <= 0) return '';
  const result: string[] = [];
  const maxValid = Math.floor(256 / charset.length) * charset.length;
  const buffer = new Uint8Array(Math.max(length * 2, 32));

  while (result.length < length) {
    crypto.getRandomValues(buffer);
    for (let i = 0; i < buffer.length && result.length < length; i++) {
      if (buffer[i] < maxValid) {
        result.push(charset[buffer[i] % charset.length]);
      }
    }
  }
  return result.join('');
}

const RADIX_DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

function isValidForRadix(digits: string, radix: number): boolean {
  const valid = new Set(RADIX_DIGITS.slice(0, radix).split(''));
  return digits.length > 0 && digits.toLowerCase().split('').every(c => valid.has(c));
}

function parseIntegerPart(intStr: string, from: number): bigint {
  let n = 0n;
  const base = BigInt(from);
  for (const ch of intStr.toLowerCase()) {
    n = n * base + BigInt(RADIX_DIGITS.indexOf(ch));
  }
  return n;
}

function parseFractionPart(fracStr: string, from: number): number {
  let value = 0;
  let divisor = from;
  for (const ch of fracStr.toLowerCase()) {
    value += RADIX_DIGITS.indexOf(ch) / divisor;
    divisor *= from;
  }
  return value;
}

function formatFractionPart(frac: number, to: number, maxDigits = 12): string {
  let result = '';
  let remaining = frac;
  for (let i = 0; i < maxDigits && remaining > 0; i++) {
    remaining *= to;
    const digit = Math.floor(remaining);
    result += RADIX_DIGITS[digit];
    remaining -= digit;
  }
  return result;
}

export function convertRadix(value: string, from: number, to: number): string {
  const trimmed = value.trim();
  if (!trimmed) return '';

  const negative = trimmed.startsWith('-');
  const abs = negative ? trimmed.slice(1) : trimmed;
  const [intPartRaw, fracPartRaw] = abs.split('.');

  if (!isValidForRadix(intPartRaw || '', from)) return '';
  if (fracPartRaw !== undefined && !isValidForRadix(fracPartRaw, from)) return '';

  try {
    const intValue = parseIntegerPart(intPartRaw, from);
    let result = intValue.toString(to);

    if (fracPartRaw) {
      const frac = parseFractionPart(fracPartRaw, from);
      const fracOut = formatFractionPart(frac, to);
      if (fracOut) result += '.' + fracOut;
    }

    result = result.toUpperCase();
    return negative && result !== '0' ? '-' + result : result;
  } catch {
    return '';
  }
}

export interface RegexMatchResult {
  fullMatch: string;
  groups: string[];
  index: number;
}

export function testRegex(pattern: string, flags: string, text: string): {
  valid: boolean;
  matches: RegexMatchResult[];
  error?: string;
} {
  try {
    const regex = new RegExp(pattern, flags);
    const matches: RegexMatchResult[] = [];
    let match: RegExpExecArray | null;
    
    if (flags.includes('g')) {
      while ((match = regex.exec(text)) !== null) {
        matches.push({
          fullMatch: match[0],
          groups: match.slice(1),
          index: match.index,
        });
        if (match.index === regex.lastIndex) regex.lastIndex++;
      }
    } else {
      match = regex.exec(text);
      if (match) {
        matches.push({
          fullMatch: match[0],
          groups: match.slice(1),
          index: match.index,
        });
      }
    }
    
    return { valid: true, matches };
  } catch (error) {
    return { valid: false, matches: [], error: (error as Error).message };
  }
}

export function replaceRegex(pattern: string, flags: string, text: string, replacement: string): string {
  try {
    const regex = new RegExp(pattern, flags);
    return text.replace(regex, replacement);
  } catch {
    return text;
  }
}

export function getRegexExplanation(pattern: string): string[] {
  const explanations: string[] = [];
  const tokens: Record<string, string> = {
    '^': '字符串开始',
    '$': '字符串结束',
    '.': '任意字符（除换行）',
    '*': '零次或多次',
    '+': '一次或多次',
    '?': '零次或一次',
    '\\d': '数字',
    '\\D': '非数字',
    '\\w': '单词字符',
    '\\W': '非单词字符',
    '\\s': '空白字符',
    '\\S': '非空白字符',
    '\\b': '单词边界',
    '\\B': '非单词边界',
    '[a-z]': '小写字母',
    '[A-Z]': '大写字母',
    '[0-9]': '数字',
    '\\n': '换行符',
    '\\t': '制表符',
  };
  
  for (const [token, meaning] of Object.entries(tokens)) {
    if (pattern.includes(token)) {
      explanations.push(`${token}: ${meaning}`);
    }
  }
  
  return explanations;
}
