// 公历农历互转（基于 lunar-javascript）
import { Solar, Lunar } from 'lunar-typescript';

export interface LunarInfo {
  lunarText: string;      // 农历日期中文
  ganzhi: string;         // 干支
  zodiac: string;         // 生肖
  jieqi: string;          // 节气（当天是节气则有值）
  yi: string[];           // 宜
  ji: string[];           // 忌
  weekDay: string;        // 星期
  solarText: string;      // 公历日期
}

function buildInfo(solar: Solar): LunarInfo {
  const lunar = solar.getLunar();
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return {
    solarText: solar.toYmd(),
    lunarText: `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    ganzhi: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInGanZhi()}月 ${lunar.getDayInGanZhi()}日`,
    zodiac: lunar.getYearShengXiao(),
    jieqi: lunar.getJieQi(),
    yi: lunar.getDayYi(),
    ji: lunar.getDayJi(),
    weekDay: days[solar.getWeek()],
  };
}

/** 公历转农历 */
export function solarToLunar(year: number, month: number, day: number): LunarInfo | null {
  try {
    return buildInfo(Solar.fromYmd(year, month, day));
  } catch {
    return null;
  }
}

/** 农历转公历（month 传负数表示闰月，如 -5 = 闰五月） */
export function lunarToSolar(year: number, month: number, day: number): LunarInfo | null {
  try {
    const lunar = Lunar.fromYmd(year, month, day);
    return buildInfo(lunar.getSolar());
  } catch {
    return null;
  }
}

export function getCurrentLunar(): LunarInfo {
  return buildInfo(Solar.fromDate(new Date()));
}
