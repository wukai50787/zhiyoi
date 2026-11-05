import dayjs from 'dayjs';

export function timestampToDate(
  timestamp: number | string,
  format = 'YYYY-MM-DD HH:mm:ss',
  unit: 'auto' | 's' | 'ms' = 'auto',
  timeZone?: string
): string {
  const ts = typeof timestamp === 'string' ? parseInt(timestamp, 10) : timestamp;
  if (isNaN(ts)) return '';
  const ms = unit === 's' ? ts * 1000 : unit === 'ms' ? ts : (ts < 1e10 ? ts * 1000 : ts);

  if (timeZone) {
    return formatInTimeZone(ms, timeZone);
  }
  return dayjs(ms).format(format);
}

// 使用 Intl API 按指定时区格式化（输出固定为 YYYY-MM-DD HH:mm:ss）
export function formatInTimeZone(ms: number, timeZone: string): string {
  try {
    const dtf = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hourCycle: 'h23',
    });
    const parts: Record<string, string> = {};
    for (const p of dtf.formatToParts(new Date(ms))) {
      parts[p.type] = p.value;
    }
    return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
  } catch {
    return '';
  }
}

// 常用时区选项
export const timeZoneOptions = [
  { value: '', label: '本地时区' },
  { value: 'Asia/Shanghai', label: '中国标准时间 (UTC+8)' },
  { value: 'UTC', label: '协调世界时 (UTC)' },
  { value: 'Asia/Tokyo', label: '东京 (UTC+9)' },
  { value: 'Europe/London', label: '伦敦 (UTC+0/+1)' },
  { value: 'Europe/Berlin', label: '柏林 (UTC+1/+2)' },
  { value: 'America/New_York', label: '纽约 (UTC-5/-4)' },
  { value: 'America/Los_Angeles', label: '洛杉矶 (UTC-8/-7)' },
  { value: 'Australia/Sydney', label: '悉尼 (UTC+10/+11)' },
];

export function dateToTimestamp(date: string | Date, inSeconds = false): number {
  const ts = dayjs(date).valueOf();
  return inSeconds ? Math.floor(ts / 1000) : ts;
}

export function getCurrentTimestamp(inSeconds = false): number {
  return inSeconds ? Math.floor(Date.now() / 1000) : Date.now();
}

export function formatDate(date: Date | string | number, format = 'YYYY-MM-DD HH:mm:ss'): string {
  return dayjs(date).format(format);
}

export function getDateDiff(start: string | Date, end: string | Date, unit: 'day' | 'hour' | 'minute' | 'second' = 'day', precise = false): number {
  const startDate = dayjs(start);
  const endDate = dayjs(end);
  if (!startDate.isValid() || !endDate.isValid()) return NaN;

  const diff = endDate.diff(startDate, unit, precise);
  return precise ? Math.round(diff * 100) / 100 : diff;
}

export function addToDate(date: string | Date, amount: number, unit: 'day' | 'hour' | 'minute' | 'second' | 'month' | 'year'): string {
  const d = dayjs(date);
  switch (unit) {
    case 'day': return d.add(amount, 'day').format('YYYY-MM-DD HH:mm:ss');
    case 'hour': return d.add(amount, 'hour').format('YYYY-MM-DD HH:mm:ss');
    case 'minute': return d.add(amount, 'minute').format('YYYY-MM-DD HH:mm:ss');
    case 'second': return d.add(amount, 'second').format('YYYY-MM-DD HH:mm:ss');
    case 'month': return d.add(amount, 'month').format('YYYY-MM-DD HH:mm:ss');
    case 'year': return d.add(amount, 'year').format('YYYY-MM-DD HH:mm:ss');
    default: return d.format('YYYY-MM-DD HH:mm:ss');
  }
}

export function getWeekDay(date: string | Date): string {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return days[dayjs(date).day()];
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

export function getDaysInMonth(year: number, month: number): number {
  return dayjs(`${year}-${month}-01`).daysInMonth();
}
