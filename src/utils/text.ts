export function toUpperCase(text: string): string {
  return text.toUpperCase();
}

export function toLowerCase(text: string): string {
  return text.toLowerCase();
}

export function toTitleCase(text: string): string {
  return text.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
}

/** 首字母小写：与首字母大写相反，每个单词首字母转小写，其余转大写 */
export function toFirstLowerCase(text: string): string {
  return text.replace(/\w\S*/g, (txt) =>
    txt.charAt(0).toLowerCase() + txt.substr(1).toUpperCase()
  );
}

export function toCamelCase(text: string): string {
  return text
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => 
      index === 0 ? word.toLowerCase() : word.toUpperCase()
    )
    .replace(/\s+/g, '');
}

export function toSnakeCase(text: string): string {
  return text
    .replace(/\W+/g, ' ')
    .split(/ |\B(?=[A-Z])/)
    .map(word => word.toLowerCase())
    .join('_');
}

export function toKebabCase(text: string): string {
  return text
    .replace(/\W+/g, ' ')
    .split(/ |\B(?=[A-Z])/)
    .map(word => word.toLowerCase())
    .join('-');
}

export function removeSpaces(text: string): string {
  return text.replace(/\s+/g, '');
}

export function removeExtraSpaces(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function removeEmptyLines(text: string): string {
  return text.split('\n').filter(line => line.trim() !== '').join('\n');
}

export function removeDuplicateLines(text: string): string {
  const lines = text.split('\n');
  return [...new Set(lines)].join('\n');
}

export function reverseText(text: string): string {
  return text.split('').reverse().join('');
}

export function reverseLines(text: string): string {
  return text.split('\n').reverse().join('\n');
}

export function sortLines(text: string, ascending = true): string {
  const lines = text.split('\n');
  lines.sort((a, b) => ascending ? a.localeCompare(b) : b.localeCompare(a));
  return lines.join('\n');
}

export function escapeString(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
}

export function toCRLF(text: string): string {
  return text.replace(/\r?\n/g, '\r\n');
}

export function toLF(text: string): string {
  return text.replace(/\r\n/g, '\n');
}

export function unescapeString(text: string): string {
  return text
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, '\\');
}

export interface TextStatistics {
  chars: number;
  charsNoSpace: number;
  words: number;
  lines: number;
  bytes: number;
}

export function getTextStats(text: string): TextStatistics {
  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, '').length;
  const lines = text ? text.split('\n').length : 0;
  const bytes = new Blob([text]).size;

  // 中日韩字符每个计为 1 个词；其余按空白分词
  const cjkChars = text.match(/[぀-ヿ㐀-䶿一-鿿豈-﫿가-힯]/g) || [];
  const nonCjk = text.replace(/[぀-ヿ㐀-䶿一-鿿豈-﫿가-힯]/g, ' ');
  const latinWords = nonCjk.trim() ? nonCjk.trim().split(/\s+/).length : 0;
  const words = cjkChars.length + latinWords;

  return { chars, charsNoSpace, words, lines, bytes };
}
