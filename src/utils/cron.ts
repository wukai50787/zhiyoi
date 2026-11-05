// CRON 表达式解析：支持 5 位（分）与 6 位（秒）cron

interface CronField {
  values: Set<number>;
  min: number;
  max: number;
  raw: string;
}

export interface CronResult {
  valid: boolean;
  error?: string;
  description?: string;
  nextRuns?: string[];
  withSeconds?: boolean;
}

const MONTH_NAMES = ['', '一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
const DOW_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function parseField(raw: string, min: number, max: number): CronField | null {
  const values = new Set<number>();
  for (const part of raw.split(',')) {
    const stepMatch = part.match(/^(.+)\/(\d+)$/);
    const step = stepMatch ? parseInt(stepMatch[2], 10) : 1;
    if (step <= 0) return null;
    let rangePart = stepMatch ? stepMatch[1] : part;

    let lo: number, hi: number;
    if (rangePart === '*' || rangePart === '?') {
      lo = min; hi = max;
    } else if (rangePart.includes('-')) {
      const [a, b] = rangePart.split('-').map(Number);
      if (isNaN(a) || isNaN(b)) return null;
      lo = a; hi = b;
    } else {
      const n = Number(rangePart);
      if (isNaN(n)) return null;
      if (stepMatch) { lo = n; hi = max; } else { lo = n; hi = n; }
    }
    if (lo < min || hi > max || lo > hi) return null;
    for (let i = lo; i <= hi; i += step) values.add(i);
  }
  return values.size ? { values, min, max, raw } : null;
}

function buildDescription(
  withSeconds: boolean,
  secF: CronField | null,
  minF: CronField,
  hourF: CronField,
  domF: CronField,
  monF: CronField,
  dowF: CronField
): string {
  const wild = (f: CronField) => f.raw === '*' || f.raw === '?';
  const stepMatch = (f: CronField) => f.raw.match(/^(.+)\/(\d+)$/);
  const single = (f: CronField) => (f.values.size === 1 ? [...f.values][0] : null);
  const listStr = (f: CronField, names?: string[]) => {
    // 连续区间且步长为 1 时用「a-b」紧凑表示
    const range = f.raw.match(/^(\d+)-(\d+)$/);
    if (range) {
      const fmt = (v: string) => (names ? names[Number(v)] : v);
      return `${fmt(range[1])}~${fmt(range[2])}`;
    }
    return [...f.values].sort((a, b) => a - b).map((v) => (names ? names[v] : String(v))).join('、');
  };
  const pad = (n: number) => String(n).padStart(2, '0');

  // 日期部分
  const dateParts: string[] = [];
  if (!wild(monF)) dateParts.push(`每年${listStr(monF, MONTH_NAMES)}`);
  if (!wild(domF)) dateParts.push(wild(monF) ? `每月 ${listStr(domF)} 日` : `${listStr(domF)} 日`);
  if (!wild(dowF)) {
    const key = [...dowF.values].sort((a, b) => a - b).join(',');
    if (key === '1,2,3,4,5') dateParts.push('工作日');
    else if (key === '0,6') dateParts.push('周末');
    else dateParts.push(`每${listStr(dowF, DOW_NAMES)}`);
  }

  // 时间部分
  const hSingle = single(hourF);
  const mSingle = single(minF);
  const hStep = stepMatch(hourF);
  const mStep = stepMatch(minF);
  let timeDesc: string;
  if (wild(hourF) && wild(minF)) {
    timeDesc = withSeconds ? '' : '每分钟';
  } else if (wild(hourF) && mStep) {
    timeDesc = mStep[1] === '*' ? `每 ${mStep[2]} 分钟` : `从 ${mStep[1]} 分开始每 ${mStep[2]} 分钟`;
  } else if (wild(hourF)) {
    timeDesc = mSingle !== null ? `每小时的第 ${mSingle} 分` : `每小时的第 ${listStr(minF)} 分`;
  } else if (hStep) {
    timeDesc = `每 ${hStep[2]} 小时`;
    if (mSingle !== null) timeDesc += `的第 ${mSingle} 分`;
    else if (!wild(minF)) timeDesc += `的第 ${listStr(minF)} 分`;
  } else if (hSingle !== null && mSingle !== null) {
    timeDesc = `${pad(hSingle)}:${pad(mSingle)}`;
  } else {
    const hh = hSingle !== null ? `${hSingle} 时` : `${listStr(hourF)} 时`;
    if (wild(minF)) timeDesc = `${hh}每分钟`;
    else if (mStep) timeDesc = `${hh}内每 ${mStep[2]} 分钟`;
    else timeDesc = `${hh}第 ${listStr(minF)} 分`;
  }

  // 秒部分
  let secDesc = '';
  if (withSeconds && secF && !wild(secF)) {
    const sSingle = single(secF);
    const sStep = stepMatch(secF);
    if (sStep && wild(minF) && wild(hourF)) secDesc = `每 ${sStep[2]} 秒`;
    else if (sStep) secDesc = `内每 ${sStep[2]} 秒`;
    else if (sSingle !== null) secDesc = `的第 ${sSingle} 秒`;
    else secDesc = `的第 ${listStr(secF)} 秒`;
  }

  // 组装：高频表达式（每分钟/每 n 分钟/每秒）省略「每天」前缀
  const omitDate = dateParts.length === 0 && (timeDesc === '' || timeDesc.startsWith('每') || timeDesc.startsWith('从'));
  const body = omitDate
    ? timeDesc + secDesc
    : [dateParts.length ? dateParts.join(' ') : '每天', timeDesc + secDesc].filter(Boolean).join(' ');
  return `${body} 执行`;
}

export function parseCron(expr: string): CronResult {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5 && parts.length !== 6) {
    return { valid: false, error: 'cron 表达式应为 5 位（分 时 日 月 周）或 6 位（秒 分 时 日 月 周）' };
  }

  const withSeconds = parts.length === 6;
  const specs = withSeconds
    ? [[0, 59], [0, 59], [0, 23], [1, 31], [1, 12], [0, 7]]  // 秒 分 时 日 月 周
    : [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];          // 分 时 日 月 周

  const fields: CronField[] = [];
  for (let i = 0; i < specs.length; i++) {
    const f = parseField(parts[i], specs[i][0], specs[i][1]);
    if (!f) return { valid: false, error: `第 ${i + 1} 位「${parts[i]}」无效（范围 ${specs[i][0]}-${specs[i][1]}）` };
    // 周几的 7 视为 0（周日）
    if (i === specs.length - 1 && f.values.has(7)) { f.values.delete(7); f.values.add(0); }
    fields.push(f);
  }

  const [secF, minF, hourF, domF, monF, dowF] = withSeconds
    ? fields
    : [null, ...fields] as (CronField | null)[];

  const description = buildDescription(withSeconds, secF, minF!, hourF!, domF!, monF!, dowF!);

  const matches = (d: Date): boolean => {
    if (!monF!.values.has(d.getMonth() + 1)) return false;
    if (!domF!.values.has(d.getDate())) return false;
    if (!dowF!.values.has(d.getDay())) return false;
    if (!hourF!.values.has(d.getHours())) return false;
    if (!minF!.values.has(d.getMinutes())) return false;
    if (withSeconds && secF && !secF.values.has(d.getSeconds())) return false;
    return true;
  };

  // 计算未来 10 次执行时间
  const nextRuns: string[] = [];
  const cursor = new Date();
  cursor.setMilliseconds(0);
  if (withSeconds) {
    cursor.setSeconds(cursor.getSeconds() + 1);
  } else {
    // 5 位 cron 精度到分：从下一分钟开始找
    cursor.setSeconds(0, 0);
    if (cursor.getTime() <= Date.now()) cursor.setMinutes(cursor.getMinutes() + 1);
  }
  const limit = new Date(cursor.getTime() + 366 * 2 * 86400000); // 最多往后找 2 年
  let guard = 0;

  while (nextRuns.length < 10 && cursor < limit && guard++ < 3_000_000) {
    if (!monF!.values.has(cursor.getMonth() + 1)) { cursor.setMonth(cursor.getMonth() + 1, 1); cursor.setHours(0, 0, 0, 0); continue; }
    if (!domF!.values.has(cursor.getDate()) || !dowF!.values.has(cursor.getDay())) { cursor.setDate(cursor.getDate() + 1); cursor.setHours(0, 0, 0, 0); continue; }
    if (!hourF!.values.has(cursor.getHours())) { cursor.setHours(cursor.getHours() + 1, 0, 0, 0); continue; }
    if (!minF!.values.has(cursor.getMinutes())) { cursor.setMinutes(cursor.getMinutes() + 1, 0, 0); continue; }
    if (withSeconds && secF && !secF.values.has(cursor.getSeconds())) { cursor.setSeconds(cursor.getSeconds() + 1, 0); continue; }
    if (matches(cursor)) {
      nextRuns.push(formatDateTime(cursor));
      if (withSeconds) cursor.setSeconds(cursor.getSeconds() + 1, 0);
      else cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
    }
  }

  return {
    valid: true,
    withSeconds,
    description,
    nextRuns,
  };
}

function formatDateTime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${days[d.getDay()]}`;
}
