// 财务工具计算逻辑（纯本地）

// ============ 支票日期大写 ============

const CD_DIGITS = '零壹贰叁肆伍陆柒捌玖';

/**
 * 支票出票日期大写（遵循银行规范）：
 * 月为壹、贰、壹拾的前加零；日为壹至玖、壹拾、贰拾、叁拾的前加零；
 * 日为拾壹至拾玖的前加壹。
 */
export function checkDateToChinese(year: number, month: number, day: number): string | null {
  if (year < 1000 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return null;

  const yearText = String(year).split('').map(d => CD_DIGITS[Number(d)]).join('') + '年';

  let monthText: string;
  if (month <= 2) monthText = '零' + CD_DIGITS[month];
  else if (month === 10) monthText = '零壹拾';
  else if (month <= 9) monthText = CD_DIGITS[month];
  else monthText = '壹拾' + CD_DIGITS[month - 10];
  monthText += '月';

  let dayText: string;
  if (day <= 9) dayText = '零' + CD_DIGITS[day];
  else if (day === 10) dayText = '零壹拾';
  else if (day === 20) dayText = '零贰拾';
  else if (day === 30) dayText = '零叁拾';
  else if (day < 20) dayText = '壹拾' + CD_DIGITS[day - 10];
  else if (day < 30) dayText = '贰拾' + CD_DIGITS[day - 20];
  else dayText = '叁拾' + CD_DIGITS[day - 30];
  dayText += '日';

  return yearText + monthText + dayText;
}

// ============ 英文金额大写 ============

const EN_ONES = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
  'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'];
const EN_TENS = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];

function threeDigitsToEnglish(n: number): string {
  const parts: string[] = [];
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  if (hundred > 0) parts.push(EN_ONES[hundred] + ' HUNDRED');
  if (rest > 0) {
    if (rest < 20) parts.push(EN_ONES[rest]);
    else {
      const ten = Math.floor(rest / 10);
      const one = rest % 10;
      parts.push(one > 0 ? `${EN_TENS[ten]}-${EN_ONES[one]}` : EN_TENS[ten]);
    }
  }
  return parts.join(' ');
}

const EN_GROUPS = ['', 'THOUSAND', 'MILLION', 'BILLION', 'TRILLION'];

export function integerToEnglish(n: number): string {
  if (n === 0) return 'ZERO';
  const groups: number[] = [];
  let num = n;
  while (num > 0) { groups.unshift(num % 1000); num = Math.floor(num / 1000); }
  return groups
    .map((g, i) => g === 0 ? '' : `${threeDigitsToEnglish(g)} ${EN_GROUPS[groups.length - 1 - i]}`.trim())
    .filter(Boolean)
    .join(' ');
}

export interface EnglishAmountOptions {
  currency?: string;      // 如 'US DOLLARS'，留空为纯数字
  centUnit?: string;      // 如 'CENTS'
  sayOnly?: boolean;      // 结尾加 ONLY
}

export function numberToEnglishAmount(input: string, opts: EnglishAmountOptions = {}): string | null {
  const trimmed = input.trim().replace(/[,$\s]/g, '');
  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) return null;

  const negative = trimmed.startsWith('-');
  const abs = negative ? trimmed.slice(1) : trimmed;
  const [intPart, fracPart = ''] = abs.split('.');
  if (intPart.length > 16) return null;

  const intNum = parseInt(intPart, 10);
  const cents = fracPart ? parseInt(fracPart.padEnd(2, '0'), 10) : 0;

  const parts: string[] = [];
  if (negative) parts.push('MINUS');
  if (intNum > 0 || cents === 0) parts.push(integerToEnglish(intNum));
  if (opts.currency) parts.push(opts.currency);

  if (cents > 0) {
    if (intNum > 0) parts.push('AND');
    if (opts.centUnit) {
      parts.push(integerToEnglish(cents));
      parts.push(opts.centUnit);
    } else {
      parts.push('POINT ' + fracPart.split('').map(d => EN_ONES[Number(d)]).join(' '));
    }
  }
  if (opts.sayOnly) parts.push('ONLY');
  return parts.join(' ');
}

// ============ 个人所得税（月度工资薪金速算） ============

export interface IncomeTaxResult {
  taxable: number;        // 应纳税所得额
  rate: number;           // 税率
  quickDeduction: number; // 速算扣除数
  tax: number;            // 税额
  afterTax: number;       // 税后收入
  effectiveRate: number;  // 实际税负
}

const INCOME_TAX_BRACKETS: [number, number, number][] = [
  [3000, 0.03, 0],
  [12000, 0.10, 210],
  [25000, 0.20, 1410],
  [35000, 0.25, 2660],
  [55000, 0.30, 4410],
  [80000, 0.35, 7160],
  [Infinity, 0.45, 15160],
];

/** 月度工资薪金个税（简化速算，未含累计预扣） */
export function calcIncomeTax(salary: number, socialInsurance = 0, specialDeduction = 0): IncomeTaxResult | null {
  if ([salary, socialInsurance, specialDeduction].some(v => isNaN(v) || v < 0)) return null;
  const taxable = Math.max(0, salary - 5000 - socialInsurance - specialDeduction);
  const bracket = INCOME_TAX_BRACKETS.find(([limit]) => taxable <= limit)!;
  const tax = Math.max(0, taxable * bracket[1] - bracket[2]);
  return {
    taxable,
    rate: bracket[1],
    quickDeduction: bracket[2],
    tax,
    afterTax: salary - socialInsurance - tax,
    effectiveRate: salary > 0 ? tax / salary : 0,
  };
}

// ============ 个人所得税（累计预扣法，实际执行口径） ============

const ANNUAL_TAX_BRACKETS: [number, number, number][] = [
  [36000, 0.03, 0],
  [144000, 0.10, 2520],
  [300000, 0.20, 16920],
  [420000, 0.25, 31920],
  [660000, 0.30, 52920],
  [960000, 0.35, 85920],
  [Infinity, 0.45, 181920],
];

export interface MonthlyTaxRow {
  month: number;
  cumulativeTaxable: number;   // 累计应纳税所得额
  rate: number;                // 当月适用预扣率
  monthTax: number;            // 当月应预扣税额
  cumulativeTax: number;       // 累计已预扣税额
  afterTax: number;            // 当月税后实发
}

export interface CumulativeTaxResult {
  rows: MonthlyTaxRow[];
  yearTax: number;             // 全年个税合计
  yearAfterTax: number;        // 全年税后收入
}

/**
 * 累计预扣法：每月税额 = 累计应纳税所得额 × 预扣率 − 速算扣除数 − 累计已预扣税额。
 * 因此收入越高，年内后期月份税率跳档，单月税额逐月不同。
 */
export function calcIncomeTaxCumulative(salary: number, socialInsurance = 0, specialDeduction = 0, months = 12): CumulativeTaxResult | null {
  if ([salary, socialInsurance, specialDeduction].some(v => isNaN(v) || v < 0)) return null;
  if (!Number.isInteger(months) || months < 1 || months > 12) return null;

  const monthlyTaxable = salary - 5000 - socialInsurance - specialDeduction;
  const rows: MonthlyTaxRow[] = [];
  let prevCumulativeTax = 0;

  for (let m = 1; m <= months; m++) {
    const cumulativeTaxable = Math.max(0, monthlyTaxable * m);
    const bracket = ANNUAL_TAX_BRACKETS.find(([limit]) => cumulativeTaxable <= limit)!;
    const cumulativeTax = Math.max(0, cumulativeTaxable * bracket[1] - bracket[2]);
    const monthTax = Math.max(0, cumulativeTax - prevCumulativeTax);
    rows.push({
      month: m,
      cumulativeTaxable,
      rate: bracket[1],
      monthTax,
      cumulativeTax,
      afterTax: salary - socialInsurance - monthTax,
    });
    prevCumulativeTax = cumulativeTax;
  }

  return {
    rows,
    yearTax: prevCumulativeTax,
    yearAfterTax: (salary - socialInsurance) * months - prevCumulativeTax,
  };
}

// ============ 年终奖个税（单独计税 vs 并入综合所得） ============

/** 按年度综合所得税率表计算税额 */
export function calcAnnualTax(annualTaxable: number): number {
  if (annualTaxable <= 0) return 0;
  const bracket = ANNUAL_TAX_BRACKETS.find(([limit]) => annualTaxable <= limit)!;
  return Math.max(0, annualTaxable * bracket[1] - bracket[2]);
}

/** 全年一次性奖金单独计税：奖金 ÷ 12 找月度税率档，税额 = 奖金 × 税率 − 速算扣除数 */
export function calcBonusSeparateTax(bonus: number): { rate: number; quickDeduction: number; tax: number } | null {
  if (isNaN(bonus) || bonus <= 0) return null;
  const monthly = bonus / 12;
  const bracket = INCOME_TAX_BRACKETS.find(([limit]) => monthly <= limit)!;
  return {
    rate: bracket[1],
    quickDeduction: bracket[2],
    tax: Math.max(0, bonus * bracket[1] - bracket[2]),
  };
}

export interface BonusCompareResult {
  salaryYearTax: number;       // 工资薪金全年个税（两种方案相同）
  separateBonusTax: number;    // 奖金单独计税税额
  separateTotal: number;       // 方案一合计
  mergedTotal: number;         // 方案二合计（奖金并入综合所得后的全年总税）
  better: 'separate' | 'merged' | 'same';
  saving: number;              // 较优方案节省的税额
}

export function compareBonusTax(salary: number, socialInsurance: number, specialDeduction: number, bonus: number): BonusCompareResult | null {
  if ([salary, socialInsurance, specialDeduction, bonus].some(v => isNaN(v) || v < 0) || bonus <= 0) return null;

  const salaryTax = calcIncomeTaxCumulative(salary, socialInsurance, specialDeduction);
  const bonusTax = calcBonusSeparateTax(bonus);
  if (!salaryTax || !bonusTax) return null;

  const salaryYearTax = salaryTax.yearTax;
  const separateTotal = salaryYearTax + bonusTax.tax;

  // 并入综合所得：全年应纳税所得额 = 工资累计应纳税所得额 + 奖金
  const mergedTaxable = Math.max(0, (salary - 5000 - socialInsurance - specialDeduction) * 12 + bonus);
  const mergedTotal = calcAnnualTax(mergedTaxable);

  const diff = Math.abs(separateTotal - mergedTotal);
  return {
    salaryYearTax,
    separateBonusTax: bonusTax.tax,
    separateTotal,
    mergedTotal,
    better: diff < 0.005 ? 'same' : separateTotal < mergedTotal ? 'separate' : 'merged',
    saving: diff,
  };
}

// ============ 劳务报酬所得税 ============

export interface LaborTaxResult {
  deduction: number;      // 减除费用
  taxable: number;        // 应纳税所得额
  rate: number;
  quickDeduction: number;
  tax: number;
  afterTax: number;
}

/** 劳务报酬所得预扣预缴（单次收入） */
export function calcLaborTax(income: number): LaborTaxResult | null {
  if (isNaN(income) || income <= 0) return null;
  const deduction = income <= 4000 ? 800 : income * 0.2;
  const taxable = income - deduction;
  let rate: number, quickDeduction: number;
  if (taxable <= 20000) { rate = 0.2; quickDeduction = 0; }
  else if (taxable <= 50000) { rate = 0.3; quickDeduction = 2000; }
  else { rate = 0.4; quickDeduction = 7000; }
  const tax = Math.max(0, taxable * rate - quickDeduction);
  return { deduction, taxable, rate, quickDeduction, tax, afterTax: income - tax };
}

// ============ 贷款计算 ============

export interface LoanScheduleRow {
  month: number;
  payment: number;        // 月供
  principal: number;      // 本金部分
  interest: number;       // 利息部分
  remaining: number;      // 剩余本金
}

export interface LoanResult {
  monthlyPayment: number;     // 等额本息月供 / 等额本金首月月供
  monthlyDecrease?: number;   // 等额本金每月递减
  totalPayment: number;
  totalInterest: number;
  schedule: LoanScheduleRow[];
}

export function calcLoan(
  principal: number,
  annualRatePercent: number,
  months: number,
  type: 'equal-payment' | 'equal-principal'
): LoanResult | null {
  if (isNaN(principal) || principal <= 0 || isNaN(annualRatePercent) || annualRatePercent < 0 || !Number.isInteger(months) || months <= 0) return null;

  const r = annualRatePercent / 100 / 12;
  const schedule: LoanScheduleRow[] = [];
  let remaining = principal;
  let totalInterest = 0;

  if (type === 'equal-payment') {
    const payment = r === 0
      ? principal / months
      : principal * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
    for (let m = 1; m <= months; m++) {
      const interest = remaining * r;
      const principalPart = payment - interest;
      remaining = Math.max(0, remaining - principalPart);
      totalInterest += interest;
      schedule.push({ month: m, payment, principal: principalPart, interest, remaining });
    }
    return {
      monthlyPayment: payment,
      totalPayment: principal + totalInterest,
      totalInterest,
      schedule,
    };
  }

  // 等额本金
  const principalPart = principal / months;
  let firstPayment = 0;
  for (let m = 1; m <= months; m++) {
    const interest = remaining * r;
    const payment = principalPart + interest;
    if (m === 1) firstPayment = payment;
    remaining = Math.max(0, remaining - principalPart);
    totalInterest += interest;
    schedule.push({ month: m, payment, principal: principalPart, interest, remaining });
  }
  return {
    monthlyPayment: firstPayment,
    monthlyDecrease: principalPart * r,
    totalPayment: principal + totalInterest,
    totalInterest,
    schedule,
  };
}

// ============ 提前还款测算 ============

export interface PrepaymentPlan {
  monthlyPayment: number;   // 新月供（等额本金为首月月供）
  months: number;           // 提前还款后的剩余期数
  futureInterest: number;   // 提前还款后还需支付的利息
  totalInterest: number;    // 全程总利息（已付 + 未来）
  interestSaved: number;    // 相对原计划节省的利息
}

export interface PrepaymentResult {
  interestPaid: number;        // 提前还款前已支付利息
  principalPaid: number;       // 提前还款前已还本金
  remainingPrincipal: number;  // 提前还款时剩余本金
  originalTotalInterest: number;
  fullyRepaid: boolean;        // 提前还款金额足以结清贷款
  reducePayment: PrepaymentPlan | null;  // 期限不变，减少月供
  shortenTerm: PrepaymentPlan | null;    // 月供不变，缩短期限
}

export function calcPrepayment(
  principal: number,
  annualRatePercent: number,
  months: number,
  type: 'equal-payment' | 'equal-principal',
  prepayMonth: number,
  prepayAmount: number
): PrepaymentResult | null {
  const base = calcLoan(principal, annualRatePercent, months, type);
  if (!base) return null;
  if (!Number.isInteger(prepayMonth) || prepayMonth < 1 || prepayMonth >= months) return null;
  if (isNaN(prepayAmount) || prepayAmount <= 0) return null;

  const r = annualRatePercent / 100 / 12;
  const paidRows = base.schedule.slice(0, prepayMonth);
  const interestPaid = paidRows.reduce((s, row) => s + row.interest, 0);
  const principalPaid = paidRows.reduce((s, row) => s + row.principal, 0);
  const remainingPrincipal = paidRows[prepayMonth - 1].remaining;
  const fullyRepaid = prepayAmount >= remainingPrincipal - 0.005;
  const newPrincipal = Math.max(0, remainingPrincipal - prepayAmount);
  const monthsLeft = months - prepayMonth;

  const result: PrepaymentResult = {
    interestPaid,
    principalPaid,
    remainingPrincipal,
    originalTotalInterest: base.totalInterest,
    fullyRepaid,
    reducePayment: null,
    shortenTerm: null,
  };
  if (fullyRepaid) return result;

  // 等额本息模拟；fixedPmt 表示月供不变（缩短期限），否则按剩余期数重算月供
  const simEqualPayment = (p: number, m: number, fixedPmt?: number) => {
    const pmt = fixedPmt ?? (r === 0 ? p / m : p * r * Math.pow(1 + r, m) / (Math.pow(1 + r, m) - 1));
    let rem = p, interest = 0, cnt = 0;
    while (rem > 0.005 && cnt <= months * 2) {
      const it = rem * r;
      if (pmt <= it && r > 0) return null; // 月供不足以覆盖利息
      interest += it;
      rem -= (pmt - it);
      cnt++;
    }
    return { pmt, interest, months: cnt };
  };

  // 等额本金模拟；fixedPart 表示月还本金不变（缩短期限），否则按剩余期数重算
  const simEqualPrincipal = (p: number, m: number, fixedPart?: number) => {
    const part = fixedPart ?? p / m;
    let rem = p, interest = 0, cnt = 0, firstPmt = 0;
    while (rem > 0.005 && cnt <= months * 2) {
      const it = rem * r;
      if (cnt === 0) firstPmt = part + it;
      interest += it;
      rem -= part;
      cnt++;
    }
    return { pmt: firstPmt, interest, months: cnt };
  };

  const buildPlan = (sim: { pmt: number; interest: number; months: number } | null): PrepaymentPlan | null => {
    if (!sim) return null;
    const totalInterest = interestPaid + sim.interest;
    return {
      monthlyPayment: sim.pmt,
      months: sim.months,
      futureInterest: sim.interest,
      totalInterest,
      interestSaved: base.totalInterest - totalInterest,
    };
  };

  if (type === 'equal-payment') {
    result.reducePayment = buildPlan(simEqualPayment(newPrincipal, monthsLeft));
    result.shortenTerm = buildPlan(simEqualPayment(newPrincipal, monthsLeft, base.monthlyPayment));
  } else {
    result.reducePayment = buildPlan(simEqualPrincipal(newPrincipal, monthsLeft));
    result.shortenTerm = buildPlan(simEqualPrincipal(newPrincipal, monthsLeft, principal / months));
  }
  return result;
}

// ============ 数字求和 ============

export interface SumResult {
  numbers: number[];
  invalid: string[];
  sum: number;
  count: number;
  average: number;
  max: number;
  min: number;
}

export function sumNumbers(text: string): SumResult | null {
  const tokens = text.split(/[\s,，、;；]+/).filter(Boolean);
  if (tokens.length === 0) return null;
  const numbers: number[] = [];
  const invalid: string[] = [];
  for (const token of tokens) {
    const n = Number(token.replace(/[¥￥$]/g, ''));
    if (isNaN(n)) invalid.push(token);
    else numbers.push(n);
  }
  if (numbers.length === 0) return null;
  const sum = numbers.reduce((a, b) => a + b, 0);
  return {
    numbers,
    invalid,
    sum,
    count: numbers.length,
    average: sum / numbers.length,
    max: Math.max(...numbers),
    min: Math.min(...numbers),
  };
}

// ============ 合同款项 ============

export interface ContractPhase {
  name: string;
  percent: number;
}

export interface ContractResult {
  totalAmount: number;        // 合同总额（输入口径）
  taxAmount: number;          // 税额
  netAmount: number;          // 不含税金额
  phases: { name: string; percent: number; amount: number }[];
  percentTotal: number;
}

export function calcContract(amount: number, taxRatePercent: number, taxInclusive: boolean, phases: ContractPhase[]): ContractResult | null {
  if (isNaN(amount) || amount <= 0 || phases.length === 0) return null;
  const rate = isNaN(taxRatePercent) ? 0 : taxRatePercent / 100;
  const netAmount = taxInclusive ? amount / (1 + rate) : amount;
  const taxAmount = taxInclusive ? amount - netAmount : amount * rate;
  const grossTotal = taxInclusive ? amount : amount * (1 + rate);
  return {
    totalAmount: grossTotal,
    taxAmount,
    netAmount,
    phases: phases.map(p => ({ ...p, amount: grossTotal * p.percent / 100 })),
    percentTotal: phases.reduce((s, p) => s + (isNaN(p.percent) ? 0 : p.percent), 0),
  };
}
