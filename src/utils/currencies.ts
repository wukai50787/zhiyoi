// 世界各国 / 地区货币数据（静态参考数据）+ 参考汇率（可修改，非实时）

export interface CurrencyInfo {
  code: string;      // ISO 4217
  name: string;      // 货币中文名
  nameEn: string;
  symbol: string;
  country: string;   // 主要使用国家 / 地区
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: 'CNY', name: '人民币', nameEn: 'Renminbi Yuan', symbol: '¥', country: '中国' },
  { code: 'USD', name: '美元', nameEn: 'US Dollar', symbol: '$', country: '美国' },
  { code: 'EUR', name: '欧元', nameEn: 'Euro', symbol: '€', country: '欧元区（德国/法国/意大利等 20 国）' },
  { code: 'JPY', name: '日元', nameEn: 'Japanese Yen', symbol: '¥', country: '日本' },
  { code: 'GBP', name: '英镑', nameEn: 'Pound Sterling', symbol: '£', country: '英国' },
  { code: 'HKD', name: '港币', nameEn: 'Hong Kong Dollar', symbol: 'HK$', country: '中国香港' },
  { code: 'MOP', name: '澳门元', nameEn: 'Macanese Pataca', symbol: 'MOP$', country: '中国澳门' },
  { code: 'TWD', name: '新台币', nameEn: 'New Taiwan Dollar', symbol: 'NT$', country: '中国台湾' },
  { code: 'KRW', name: '韩元', nameEn: 'South Korean Won', symbol: '₩', country: '韩国' },
  { code: 'SGD', name: '新加坡元', nameEn: 'Singapore Dollar', symbol: 'S$', country: '新加坡' },
  { code: 'AUD', name: '澳大利亚元', nameEn: 'Australian Dollar', symbol: 'A$', country: '澳大利亚' },
  { code: 'NZD', name: '新西兰元', nameEn: 'New Zealand Dollar', symbol: 'NZ$', country: '新西兰' },
  { code: 'CAD', name: '加拿大元', nameEn: 'Canadian Dollar', symbol: 'C$', country: '加拿大' },
  { code: 'CHF', name: '瑞士法郎', nameEn: 'Swiss Franc', symbol: 'CHF', country: '瑞士' },
  { code: 'SEK', name: '瑞典克朗', nameEn: 'Swedish Krona', symbol: 'kr', country: '瑞典' },
  { code: 'NOK', name: '挪威克朗', nameEn: 'Norwegian Krone', symbol: 'kr', country: '挪威' },
  { code: 'DKK', name: '丹麦克朗', nameEn: 'Danish Krone', symbol: 'kr', country: '丹麦' },
  { code: 'RUB', name: '俄罗斯卢布', nameEn: 'Russian Ruble', symbol: '₽', country: '俄罗斯' },
  { code: 'INR', name: '印度卢比', nameEn: 'Indian Rupee', symbol: '₹', country: '印度' },
  { code: 'BRL', name: '巴西雷亚尔', nameEn: 'Brazilian Real', symbol: 'R$', country: '巴西' },
  { code: 'MXN', name: '墨西哥比索', nameEn: 'Mexican Peso', symbol: 'Mex$', country: '墨西哥' },
  { code: 'ARS', name: '阿根廷比索', nameEn: 'Argentine Peso', symbol: 'AR$', country: '阿根廷' },
  { code: 'CLP', name: '智利比索', nameEn: 'Chilean Peso', symbol: 'CL$', country: '智利' },
  { code: 'COP', name: '哥伦比亚比索', nameEn: 'Colombian Peso', symbol: 'COL$', country: '哥伦比亚' },
  { code: 'ZAR', name: '南非兰特', nameEn: 'South African Rand', symbol: 'R', country: '南非' },
  { code: 'EGP', name: '埃及镑', nameEn: 'Egyptian Pound', symbol: 'E£', country: '埃及' },
  { code: 'NGN', name: '尼日利亚奈拉', nameEn: 'Nigerian Naira', symbol: '₦', country: '尼日利亚' },
  { code: 'KES', name: '肯尼亚先令', nameEn: 'Kenyan Shilling', symbol: 'KSh', country: '肯尼亚' },
  { code: 'TRY', name: '土耳其里拉', nameEn: 'Turkish Lira', symbol: '₺', country: '土耳其' },
  { code: 'ILS', name: '以色列新谢克尔', nameEn: 'Israeli New Shekel', symbol: '₪', country: '以色列' },
  { code: 'AED', name: '阿联酋迪拉姆', nameEn: 'UAE Dirham', symbol: 'د.إ', country: '阿联酋' },
  { code: 'SAR', name: '沙特里亚尔', nameEn: 'Saudi Riyal', symbol: '﷼', country: '沙特阿拉伯' },
  { code: 'QAR', name: '卡塔尔里亚尔', nameEn: 'Qatari Riyal', symbol: 'QR', country: '卡塔尔' },
  { code: 'KWD', name: '科威特第纳尔', nameEn: 'Kuwaiti Dinar', symbol: 'KD', country: '科威特' },
  { code: 'THB', name: '泰铢', nameEn: 'Thai Baht', symbol: '฿', country: '泰国' },
  { code: 'VND', name: '越南盾', nameEn: 'Vietnamese Dong', symbol: '₫', country: '越南' },
  { code: 'IDR', name: '印尼盾', nameEn: 'Indonesian Rupiah', symbol: 'Rp', country: '印度尼西亚' },
  { code: 'MYR', name: '马来西亚林吉特', nameEn: 'Malaysian Ringgit', symbol: 'RM', country: '马来西亚' },
  { code: 'PHP', name: '菲律宾比索', nameEn: 'Philippine Peso', symbol: '₱', country: '菲律宾' },
  { code: 'PKR', name: '巴基斯坦卢比', nameEn: 'Pakistani Rupee', symbol: '₨', country: '巴基斯坦' },
  { code: 'BDT', name: '孟加拉塔卡', nameEn: 'Bangladeshi Taka', symbol: '৳', country: '孟加拉国' },
  { code: 'LKR', name: '斯里兰卡卢比', nameEn: 'Sri Lankan Rupee', symbol: 'Rs', country: '斯里兰卡' },
  { code: 'NPR', name: '尼泊尔卢比', nameEn: 'Nepalese Rupee', symbol: 'Rs', country: '尼泊尔' },
  { code: 'KZT', name: '哈萨克斯坦坚戈', nameEn: 'Kazakhstani Tenge', symbol: '₸', country: '哈萨克斯坦' },
  { code: 'MNT', name: '蒙古图格里克', nameEn: 'Mongolian Tugrik', symbol: '₮', country: '蒙古' },
  { code: 'MMK', name: '缅甸元', nameEn: 'Myanmar Kyat', symbol: 'K', country: '缅甸' },
  { code: 'KHR', name: '柬埔寨瑞尔', nameEn: 'Cambodian Riel', symbol: '៛', country: '柬埔寨' },
  { code: 'LAK', name: '老挝基普', nameEn: 'Lao Kip', symbol: '₭', country: '老挝' },
  { code: 'BND', name: '文莱元', nameEn: 'Brunei Dollar', symbol: 'B$', country: '文莱' },
  { code: 'PLN', name: '波兰兹罗提', nameEn: 'Polish Zloty', symbol: 'zł', country: '波兰' },
  { code: 'CZK', name: '捷克克朗', nameEn: 'Czech Koruna', symbol: 'Kč', country: '捷克' },
  { code: 'HUF', name: '匈牙利福林', nameEn: 'Hungarian Forint', symbol: 'Ft', country: '匈牙利' },
  { code: 'RON', name: '罗马尼亚列伊', nameEn: 'Romanian Leu', symbol: 'lei', country: '罗马尼亚' },
  { code: 'BGN', name: '保加利亚列弗', nameEn: 'Bulgarian Lev', symbol: 'лв', country: '保加利亚' },
  { code: 'HRK', name: '克罗地亚库纳', nameEn: 'Croatian Kuna', symbol: 'kn', country: '克罗地亚' },
  { code: 'UAH', name: '乌克兰格里夫纳', nameEn: 'Ukrainian Hryvnia', symbol: '₴', country: '乌克兰' },
  { code: 'ISK', name: '冰岛克朗', nameEn: 'Icelandic Krona', symbol: 'kr', country: '冰岛' },
  { code: 'XAU', name: '黄金（盎司）', nameEn: 'Gold (troy ounce)', symbol: 'XAU', country: '贵金属计价' },
  { code: 'XAG', name: '白银（盎司）', nameEn: 'Silver (troy ounce)', symbol: 'XAG', country: '贵金属计价' },
];

/** 参考汇率：1 外币 ≈ 多少人民币（非实时，可在页面修改） */
export interface RateEntry {
  code: string;
  rate: number;
}

export const DEFAULT_RATES: RateEntry[] = [
  { code: 'USD', rate: 7.10 },
  { code: 'EUR', rate: 7.80 },
  { code: 'JPY', rate: 0.048 },
  { code: 'GBP', rate: 9.20 },
  { code: 'HKD', rate: 0.91 },
  { code: 'KRW', rate: 0.0052 },
  { code: 'SGD', rate: 5.35 },
  { code: 'AUD', rate: 4.70 },
  { code: 'CAD', rate: 5.15 },
  { code: 'CHF', rate: 8.05 },
  { code: 'TWD', rate: 0.22 },
  { code: 'THB', rate: 0.20 },
  { code: 'RUB', rate: 0.078 },
  { code: 'INR', rate: 0.085 },
  { code: 'MOP', rate: 0.88 },
];
