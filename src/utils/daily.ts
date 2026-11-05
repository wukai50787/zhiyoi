import { cryptoRandomPick } from './dev';

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous?: boolean;
}

export function generatePassword(options: PasswordOptions): string {
  const chars = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  };

  let charset = '';
  if (options.uppercase) charset += chars.uppercase;
  if (options.lowercase) charset += chars.lowercase;
  if (options.numbers) charset += chars.numbers;
  if (options.symbols) charset += chars.symbols;

  if (options.excludeAmbiguous) {
    charset = charset.split('').filter(c => !'Il1O0'.includes(c)).join('');
  }

  if (charset === '') return '';

  return cryptoRandomPick(charset, options.length);
}

export function calculatePasswordStrength(password: string): 'weak' | 'medium' | 'strong' {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  
  if (score <= 2) return 'weak';
  if (score <= 4) return 'medium';
  return 'strong';
}

export interface ColorValues {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
}

export function generateRandomColor(): ColorValues {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  
  return {
    hex: rgbToHex(r, g, b),
    rgb: { r, g, b },
    hsl: rgbToHsl(r, g, b),
  };
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  } : null;
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.max(0, Math.min(255, x)).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('').toUpperCase();
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360;
  s /= 100;
  l /= 100;
  
  let r: number, g: number, b: number;
  
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

export interface UnitCategory {
  id: string;
  name: string;
  units: Unit[];
}

export interface Unit {
  id: string;
  name: string;
  factor: number;
  /** 厂商标准（1000 进制）下的系数，仅存储单位使用 */
  factorSI?: number;
  offset?: number;
}

export const unitCategories: UnitCategory[] = [
  {
    id: 'length',
    name: '长度',
    units: [
      { id: 'mm', name: '毫米 (mm)', factor: 0.001 },
      { id: 'cm', name: '厘米 (cm)', factor: 0.01 },
      { id: 'm', name: '米 (m)', factor: 1 },
      { id: 'km', name: '千米 (km)', factor: 1000 },
      { id: 'in', name: '英寸 (in)', factor: 0.0254 },
      { id: 'ft', name: '英尺 (ft)', factor: 0.3048 },
      { id: 'yd', name: '码 (yd)', factor: 0.9144 },
      { id: 'mi', name: '英里 (mi)', factor: 1609.344 },
    ],
  },
  {
    id: 'weight',
    name: '重量',
    units: [
      { id: 'mg', name: '毫克 (mg)', factor: 0.000001 },
      { id: 'g', name: '克 (g)', factor: 0.001 },
      { id: 'kg', name: '千克 (kg)', factor: 1 },
      { id: 't', name: '吨 (t)', factor: 1000 },
      { id: 'lb', name: '磅 (lb)', factor: 0.453592 },
      { id: 'oz', name: '盎司 (oz)', factor: 0.0283495 },
    ],
  },
  {
    id: 'temperature',
    name: '温度',
    units: [
      { id: 'c', name: '摄氏度 (°C)', factor: 1 },
      { id: 'f', name: '华氏度 (°F)', factor: 1 },
      { id: 'k', name: '开尔文 (K)', factor: 1 },
    ],
  },
  {
    id: 'area',
    name: '面积',
    units: [
      { id: 'cm2', name: '平方厘米 (cm²)', factor: 0.0001 },
      { id: 'm2', name: '平方米 (m²)', factor: 1 },
      { id: 'km2', name: '平方千米 (km²)', factor: 1000000 },
      { id: 'ha', name: '公顷 (ha)', factor: 10000 },
      { id: 'ac', name: '英亩 (ac)', factor: 4046.86 },
      { id: 'ft2', name: '平方英尺 (ft²)', factor: 0.092903 },
    ],
  },
  {
    id: 'time',
    name: '时间',
    units: [
      { id: 'us', name: '微秒 (µs)', factor: 0.000001 },
      { id: 'ms', name: '毫秒 (ms)', factor: 0.001 },
      { id: 's', name: '秒 (s)', factor: 1 },
      { id: 'min', name: '分钟 (min)', factor: 60 },
      { id: 'h', name: '小时 (h)', factor: 3600 },
      { id: 'd', name: '天 (d)', factor: 86400 },
      { id: 'wk', name: '周 (wk)', factor: 604800 },
      { id: 'yr', name: '年 (365天)', factor: 31536000 },
    ],
  },
  {
    id: 'storage',
    name: '存储',
    units: [
      { id: 'B', name: '字节 (B)', factor: 1, factorSI: 1 },
      { id: 'KB', name: 'KB', factor: 1024, factorSI: 1000 },
      { id: 'MB', name: 'MB', factor: 1024 ** 2, factorSI: 1000 ** 2 },
      { id: 'GB', name: 'GB', factor: 1024 ** 3, factorSI: 1000 ** 3 },
      { id: 'TB', name: 'TB', factor: 1024 ** 4, factorSI: 1000 ** 4 },
      { id: 'PB', name: 'PB', factor: 1024 ** 5, factorSI: 1000 ** 5 },
    ],
  },
  {
    id: 'speed',
    name: '网速',
    units: [
      { id: 'bps', name: 'bps (比特/秒)', factor: 1 },
      { id: 'Kbps', name: 'Kbps', factor: 1024 },
      { id: 'Mbps', name: 'Mbps', factor: 1024 ** 2 },
      { id: 'Gbps', name: 'Gbps', factor: 1024 ** 3 },
      { id: 'KBs', name: 'KB/s (千字节/秒)', factor: 8 * 1024 },
      { id: 'MBs', name: 'MB/s (兆字节/秒)', factor: 8 * 1024 ** 2 },
    ],
  },
];

export function convertUnit(value: number, from: Unit, to: Unit, categoryId: string, useSI = false): number {
  if (categoryId === 'temperature') {
    let celsius: number;
    
    // Convert to Celsius first
    switch (from.id) {
      case 'c': celsius = value; break;
      case 'f': celsius = (value - 32) * 5 / 9; break;
      case 'k': celsius = value - 273.15; break;
      default: celsius = value;
    }
    
    // Convert from Celsius to target
    switch (to.id) {
      case 'c': return celsius;
      case 'f': return celsius * 9 / 5 + 32;
      case 'k': return celsius + 273.15;
      default: return celsius;
    }
  }
  
  // For other units, use factor conversion（存储单位可切换 1000/1024 标准）
  const fromFactor = useSI && from.factorSI !== undefined ? from.factorSI : from.factor;
  const toFactor = useSI && to.factorSI !== undefined ? to.factorSI : to.factor;
  const baseValue = value * fromFactor;
  return baseValue / toFactor;
}
