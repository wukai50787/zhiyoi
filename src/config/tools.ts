import type { Component } from 'vue'
import {
  Link, Lock, Key, Document, Files, EditPen, CopyDocument, Clock, Timer, Calendar,
  AlarmClock, Coin, Money, Wallet, CreditCard, Histogram, DataAnalysis, Collection,
  Notebook, PriceTag, MagicStick, Brush, SetUp, Connection, Share, Refresh, Finished,
  Odometer, Compass, Switch, Grid, Picture, Moon, Position, Cpu, Tickets, Stamp
} from '@element-plus/icons-vue'

export interface ToolMeta {
  id: string
  name: string
  desc: string
  category: string
  icon: Component
  keywords: string[]
}

export interface Category {
  id: string
  name: string
  gradient: string
}

export const categories: Category[] = [
  { id: 'dev', name: '开发工具', gradient: 'linear-gradient(135deg,#3b82f6,#06b6d4)' },
  { id: 'encode', name: '编码加密', gradient: 'linear-gradient(135deg,#8b5cf6,#d946ef)' },
  { id: 'text', name: '文本处理', gradient: 'linear-gradient(135deg,#10b981,#84cc16)' },
  { id: 'daily', name: '日常助手', gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)' },
  { id: 'time', name: '时间日期', gradient: 'linear-gradient(135deg,#ec4899,#8b5cf6)' },
  { id: 'finance', name: '金融计算', gradient: 'linear-gradient(135deg,#14b8a6,#3b82f6)' },
]

export const tools: ToolMeta[] = [
  // ===== 开发工具 =====
  { id: 'json', name: 'JSON 格式化', desc: '格式化、压缩、校验 JSON 数据', category: 'dev', icon: Document, keywords: ['json', 'format'] },
  { id: 'uuid', name: 'UUID 生成器', desc: '批量生成 UUID v4', category: 'dev', icon: Key, keywords: ['uuid', 'guid'] },
  { id: 'regex', name: '正则测试', desc: '正则表达式匹配与替换', category: 'dev', icon: MagicStick, keywords: ['regex', 'regexp'] },
  { id: 'cron', name: 'Cron 表达式', desc: 'Cron 表达式解析与预览', category: 'dev', icon: AlarmClock, keywords: ['cron'] },
  { id: 'jwt', name: 'JWT 解析', desc: '解码查看 JWT 头部与载荷', category: 'dev', icon: Lock, keywords: ['jwt', 'token'] },
  { id: 'ip', name: 'IP 查询', desc: 'IP 归属地查询与 CIDR 计算', category: 'dev', icon: Connection, keywords: ['ip', 'cidr'] },
  { id: 'yaml', name: 'YAML 转换', desc: 'YAML 与 JSON 互相转换', category: 'dev', icon: Files, keywords: ['yaml', 'yml'] },
  { id: 'radix', name: '进制转换', desc: '二 / 八 / 十 / 十六进制互转', category: 'dev', icon: Switch, keywords: ['radix', 'hex', 'binary'] },
  { id: 'url-parse', name: 'URL 解析', desc: '解析 URL 的各个组成部分', category: 'dev', icon: Share, keywords: ['url'] },
  // ===== 编码加密 =====
  { id: 'base64', name: 'Base64 编解码', desc: '文本的 Base64 编码与解码', category: 'encode', icon: CopyDocument, keywords: ['base64'] },
  { id: 'url-encode', name: 'URL 编解码', desc: 'URL 参数百分号编解码', category: 'encode', icon: Link, keywords: ['urlencode'] },
  { id: 'unicode', name: 'Unicode 转换', desc: '中文与 Unicode 码点互转', category: 'encode', icon: Notebook, keywords: ['unicode'] },
  { id: 'hex', name: 'Hex 转换', desc: '文本与十六进制互转', category: 'encode', icon: Cpu, keywords: ['hex', '16'] },
  { id: 'html-entity', name: 'HTML 实体', desc: 'HTML 特殊字符转义与还原', category: 'encode', icon: Tickets, keywords: ['html', 'entity', 'escape'] },
  { id: 'hash', name: 'Hash 计算', desc: 'MD5 / SHA / CRC32 / HMAC', category: 'encode', icon: Finished, keywords: ['md5', 'sha', 'hmac', 'crc32'] },
  { id: 'aes', name: 'AES 加解密', desc: 'AES 对称加密，密钥本地运算', category: 'encode', icon: Lock, keywords: ['aes'] },
  // ===== 文本处理 =====
  { id: 'diff', name: '文本对比', desc: '双栏差异高亮对比', category: 'text', icon: Files, keywords: ['diff', 'compare'] },
  { id: 'text-case', name: '大小写转换', desc: '驼峰、下划线等命名互转', category: 'text', icon: EditPen, keywords: ['case', 'camel'] },
  { id: 'text-replace', name: '文本替换', desc: '查找替换，支持正则', category: 'text', icon: Refresh, keywords: ['replace', 'find'] },
  { id: 'text-format', name: '文本格式化', desc: '去空格、去重、排序、转义', category: 'text', icon: Collection, keywords: ['format', 'trim', 'dedup'] },
  { id: 'text-stats', name: '字数统计', desc: '字符、单词、行数统计', category: 'text', icon: DataAnalysis, keywords: ['count', 'words'] },
  { id: 'csv', name: 'CSV 转换', desc: 'CSV 与 JSON 互相转换', category: 'text', icon: Grid, keywords: ['csv'] },
  // ===== 日常助手 =====
  { id: 'qrcode', name: '二维码生成', desc: '文本 / 链接生成二维码', category: 'daily', icon: Grid, keywords: ['qr', 'qrcode'] },
  { id: 'color', name: '颜色工具', desc: '取色与 HEX / RGB / HSL 转换', category: 'daily', icon: Brush, keywords: ['color', 'rgb'] },
  { id: 'password', name: '密码生成', desc: '随机强密码生成器', category: 'daily', icon: Key, keywords: ['password'] },
  { id: 'calculator', name: '计算器', desc: '四则运算计算器', category: 'daily', icon: Odometer, keywords: ['calc'] },
  { id: 'img-base64', name: '图片转 Base64', desc: '图片与 Base64 互转预览', category: 'daily', icon: Picture, keywords: ['image'] },
  { id: 'unit', name: '单位换算', desc: '长度、重量、温度等换算', category: 'daily', icon: Compass, keywords: ['unit'] },
  // ===== 时间日期 =====
  { id: 'timestamp', name: '时间戳转换', desc: 'Unix 时间戳与日期互转', category: 'time', icon: Clock, keywords: ['timestamp', 'unix'] },
  { id: 'date-calc', name: '日期计算', desc: '日期加减与间隔计算', category: 'time', icon: Calendar, keywords: ['date'] },
  { id: 'countdown', name: '倒计时', desc: '重要日子倒计时', category: 'time', icon: Timer, keywords: ['countdown'] },
  { id: 'lunar', name: '农历查询', desc: '公农历互转与黄历宜忌', category: 'time', icon: Moon, keywords: ['lunar'] },
  { id: 'timezone', name: '时区转换', desc: '时区换算与世界时钟', category: 'time', icon: Position, keywords: ['timezone'] },
  // ===== 金融计算 =====
  { id: 'loan', name: '房贷计算器', desc: '等额本息 / 本金还款计划', category: 'finance', icon: Coin, keywords: ['loan', 'mortgage'] },
  { id: 'income-tax', name: '个税计算', desc: '工资个税与累计预扣明细', category: 'finance', icon: Wallet, keywords: ['tax'] },
  { id: 'labor-tax', name: '劳务报酬个税', desc: '劳务报酬预扣预缴计算', category: 'finance', icon: CreditCard, keywords: ['labor'] },
  { id: 'exchange', name: '汇率换算', desc: '主流货币汇率换算', category: 'finance', icon: Refresh, keywords: ['exchange', 'fx'] },
  { id: 'rmb-upper', name: '人民币大写', desc: '金额转大写中文', category: 'finance', icon: Money, keywords: ['rmb'] },
  { id: 'check-date', name: '支票日期大写', desc: '票据大写日期生成', category: 'finance', icon: Stamp, keywords: ['check', 'date'] },
  { id: 'english-amount', name: '金额英文大写', desc: '数字金额转英文表述', category: 'finance', icon: EditPen, keywords: ['english', 'amount'] },
  { id: 'contract-pay', name: '合同付款拆分', desc: '按阶段比例拆分合同款', category: 'finance', icon: PriceTag, keywords: ['contract'] },
  { id: 'social', name: '五险一金', desc: '社保公积金缴纳测算', category: 'finance', icon: Histogram, keywords: ['social', 'insurance'] },
  { id: 'sum', name: '求和工具', desc: '多行数字快速求和统计', category: 'finance', icon: DataAnalysis, keywords: ['sum'] },
  { id: 'currency-list', name: '货币列表', desc: '全球货币代码速查', category: 'finance', icon: Money, keywords: ['currency', 'iso4217'] },
]

export function categoryOf(id: string): Category | undefined {
  return categories.find(c => c.id === id)
}
