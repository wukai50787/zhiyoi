// 时区转换工具函数（基于 Intl API，无需时区数据库）

function getZoneParts(ms: number, timeZone: string): Record<string, number> {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const parts: Record<string, number> = {};
  for (const p of dtf.formatToParts(new Date(ms))) {
    if (p.type !== 'literal') parts[p.type] = parseInt(p.value, 10);
  }
  return parts;
}

function partsToUtcMs(p: Record<string, number>): number {
  return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
}

/** 某时刻某时区的 UTC 偏移（毫秒） */
export function getZoneOffsetMs(ms: number, timeZone: string): number {
  return partsToUtcMs(getZoneParts(ms, timeZone)) - ms;
}

/** 把「fromZone 时区的墙上时间」转换为 toZone 时区的墙上时间 */
export function convertZoneTime(
  dateStr: string,
  fromZone: string,
  toZone: string
): { time: string; offsetHours: number } | null {
  // dateStr 形如 2026-09-18T15:55 或 2026-09-18 15:55
  const m = dateStr.match(/(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m;
  const wallAsUtc = Date.UTC(+y, +mo - 1, +d, +h, +mi, +(s || 0));

  // 迭代一次求精确偏移（应对夏令时边界）
  let utcMs = wallAsUtc - getZoneOffsetMs(wallAsUtc, fromZone);
  utcMs = wallAsUtc - getZoneOffsetMs(utcMs, fromZone);

  const target = getZoneParts(utcMs, toZone);
  const pad = (n: number) => String(n).padStart(2, '0');
  const time = `${target.year}-${pad(target.month)}-${pad(target.day)} ${pad(target.hour % 24)}:${pad(target.minute)}:${pad(target.second)}`;

  const offsetHours = (getZoneOffsetMs(utcMs, toZone) - getZoneOffsetMs(utcMs, fromZone)) / 3600000;
  return { time, offsetHours };
}

/** 当前时刻在各时区的时间 */
export function nowInZone(timeZone: string): string {
  const p = getZoneParts(Date.now(), timeZone);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${p.year}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour % 24)}:${pad(p.minute)}:${pad(p.second)}`;
}

export const zoneConvertOptions = [
  { value: 'Asia/Shanghai', label: '北京 (UTC+8)' },
  { value: 'UTC', label: 'UTC (UTC+0)' },
  { value: 'Asia/Tokyo', label: '东京 (UTC+9)' },
  { value: 'Asia/Seoul', label: '首尔 (UTC+9)' },
  { value: 'Asia/Singapore', label: '新加坡 (UTC+8)' },
  { value: 'Europe/London', label: '伦敦 (UTC+0/+1)' },
  { value: 'Europe/Berlin', label: '柏林 (UTC+1/+2)' },
  { value: 'America/New_York', label: '纽约 (UTC-5/-4)' },
  { value: 'America/Chicago', label: '芝加哥 (UTC-6/-5)' },
  { value: 'America/Los_Angeles', label: '洛杉矶 (UTC-8/-7)' },
  { value: 'Australia/Sydney', label: '悉尼 (UTC+10/+11)' },
];
