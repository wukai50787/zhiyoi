// 公网 IP 归属地查询（联网调用第三方免费接口，仅发送被查询的 IP）
import { getIpInfo } from './ip';

export interface IpGeoResult {
  ip: string;
  country: string;
  region: string;
  city: string;
  isp: string;
  timezone?: string;
  latitude?: number;
  longitude?: number;
  source: string;
}

export interface IpGeoResponse {
  ok: boolean;
  data?: IpGeoResult;
  error?: string;
}

function withTimeout(ms: number): { signal: AbortSignal; cancel: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, cancel: () => clearTimeout(timer) };
}

async function fromIpWhoIs(ip: string): Promise<IpGeoResult> {
  const { signal, cancel } = withTimeout(8000);
  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?lang=zh-CN`, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    if (!j.success) throw new Error(j.message || '查询失败');
    return {
      ip: j.ip,
      country: j.country || '',
      region: j.region || '',
      city: j.city || '',
      isp: j.connection?.isp || j.connection?.org || '',
      timezone: j.timezone?.id,
      latitude: j.latitude,
      longitude: j.longitude,
      source: 'ipwho.is',
    };
  } finally {
    cancel();
  }
}

async function fromIpSb(ip: string): Promise<IpGeoResult> {
  const { signal, cancel } = withTimeout(8000);
  try {
    const res = await fetch(`https://api.ip.sb/geoip/${encodeURIComponent(ip)}`, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    if (!j.ip) throw new Error('查询失败');
    return {
      ip: j.ip,
      country: j.country || '',
      region: j.region || '',
      city: j.city || '',
      isp: j.isp || j.organization || j.asn_organization || '',
      timezone: j.timezone,
      latitude: j.latitude,
      longitude: j.longitude,
      source: 'ip.sb',
    };
  } finally {
    cancel();
  }
}

/**
 * 获取本机的 IPv4 公网地址，可选同时探测 IPv6。
 *
 * 浏览器无法指定请求走哪种协议，只能利用「单栈域名」迫使系统走对应协议：
 * - api-ipv4.ip.sb 只有 A 记录（纯 IPv4）、api-ipv6.ip.sb 只有 AAAA 记录（纯 IPv6）
 * - ipwho.is 为双栈源，返回系统优选协议的地址，同时附带归属地
 *
 * 源并行请求后合并：某一协议探测不到时对应字段为空；
 * 归属地优先复用双栈源已返回的数据，避免二次请求触发限流。
 */
export interface SelfIpsResult {
  ok: boolean;
  v4?: string;
  v6?: string;
  /** 双栈源成功时附带的归属地，直接复用避免二次请求触发限流 */
  geo?: IpGeoResult;
  error?: string;
}

async function tryTextIp(url: string): Promise<string | null> {
  // 超时收紧到 3s：Promise.all 会等全部请求，挂起的源不应拖累整体查询
  const { signal, cancel } = withTimeout(3000);
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const ip = (await res.text()).trim();
    return getIpInfo(ip) ? ip : null;
  } catch {
    return null;
  } finally {
    cancel();
  }
}

async function tryIpWhoIsSelfGeo(): Promise<IpGeoResult | null> {
  try {
    return await fromIpWhoIs('');
  } catch {
    return null;
  }
}

export async function fetchSelfIps(includeV6 = false): Promise<SelfIpsResult> {
  const [whois, v4Text, v6Text] = await Promise.all([
    tryIpWhoIsSelfGeo(),
    tryTextIp('https://api-ipv4.ip.sb/ip'),
    // IPv6 按需探测：无 v6 出口的网络会探测失败并在 Console 留错误日志
    includeV6 ? tryTextIp('https://api-ipv6.ip.sb/ip') : Promise.resolve(null),
  ]);
  // 单栈探测源优先，双栈源兜底（双栈源返回的是系统优选协议的地址）
  const candidates = [v4Text, v6Text, whois?.ip].filter(
    (ip): ip is string => !!ip && !!getIpInfo(ip)
  );
  const v4 = candidates.find((ip) => getIpInfo(ip)?.version === 'IPv4');
  const v6 = candidates.find((ip) => getIpInfo(ip)?.version === 'IPv6');
  if (!v4 && !v6) {
    return { ok: false, error: '获取本机 IP 失败：所有查询源均不可达，请检查网络后重试' };
  }
  return { ok: true, v4, v6, geo: whois || undefined };
}

/**
 * 查询公网 IP 归属地；ip 为空时查询本机公网 IP。
 * 私有/保留地址直接报错，不发网络请求。
 */
export async function lookupIpGeo(ip: string): Promise<IpGeoResponse> {
  const target = ip.trim();

  if (target) {
    const info = getIpInfo(target);
    if (!info) return { ok: false, error: '不是合法的 IP 地址' };
    if (info.type !== '公网地址') {
      return { ok: false, error: `${target} 是${info.type}，没有公网归属地` };
    }
  }

  const providers = [fromIpWhoIs, fromIpSb];
  const errors: string[] = [];
  for (const provider of providers) {
    try {
      const data = await provider(target);
      return { ok: true, data };
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }
  return { ok: false, error: `所有查询源均不可用（${errors[0] || '网络错误'}），请稍后重试` };
}
