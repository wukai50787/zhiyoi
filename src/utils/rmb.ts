// 人民币金额大写转换

const DIGITS = '零壹贰叁肆伍陆柒捌玖';
const INT_UNITS = ['', '拾', '佰', '仟'];
const GROUP_UNITS = ['', '万', '亿', '兆'];

function fourDigitsToCn(num: number): string {
  let result = '';
  let zeroPending = false;
  const s = String(num).padStart(4, '0');
  for (let i = 0; i < 4; i++) {
    const d = Number(s[i]);
    const unit = INT_UNITS[3 - i];
    if (d === 0) {
      if (result) zeroPending = true;
    } else {
      if (zeroPending) { result += '零'; zeroPending = false; }
      result += DIGITS[d] + unit;
    }
  }
  return result;
}

export function numberToRmb(input: string): string | null {
  const trimmed = input.trim().replace(/[,，￥¥\s]/g, '');
  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) return null;

  const negative = trimmed.startsWith('-');
  const abs = negative ? trimmed.slice(1) : trimmed;
  const [intPart, fracPart = ''] = abs.split('.');

  if (intPart.length > 16) return null; // 超出安全范围

  const intNum = parseInt(intPart, 10);
  let result = '';

  if (intNum === 0) {
    result = '';
  } else {
    // 每 4 位一组
    const groups: number[] = [];
    let n = intNum;
    while (n > 0) { groups.unshift(n % 10000); n = Math.floor(n / 10000); }
    groups.forEach((g, idx) => {
      if (g === 0) {
        if (result && !result.endsWith('零') && idx < groups.length - 1 && groups.slice(idx + 1).some(x => x > 0)) {
          result += '零';
        }
        return;
      }
      const groupText = fourDigitsToCn(g);
      const unit = GROUP_UNITS[groups.length - 1 - idx] || '';
      // 小组（<1000）且非首组时补零
      if (result && g < 1000 && !result.endsWith('零')) result += '零';
      result += groupText + unit;
    });
  }

  let text = (negative ? '负' : '') + (result ? result + '元' : '');

  const jiao = Number(fracPart[0] || 0);
  const fen = Number(fracPart[1] || 0);
  if (jiao === 0 && fen === 0) {
    text = text ? text + '整' : '零元整';
  } else {
    if (jiao > 0) text += DIGITS[jiao] + '角';
    else if (result && fen > 0) text += '零';
    if (fen > 0) text += DIGITS[fen] + '分';
    if (!text) text = (jiao === 0 && fen === 0) ? '零元整' : text;
  }
  if (!text) text = '零元整';
  return text;
}
