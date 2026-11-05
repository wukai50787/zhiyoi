// IP 工具：IPv4/IPv6 校验、CIDR 网段计算（纯本地）

export function isValidIPv4(ip: string): boolean {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every(p => /^\d{1,3}$/.test(p) && Number(p) <= 255 && (p === '0' || !p.startsWith('0')));
}

export function isValidIPv6(ip: string): boolean {
  const s = ip.trim();
  if (!/^[0-9a-fA-F:]+$/.test(s) || !s.includes(':')) return false;
  const halves = s.split('::');
  if (halves.length > 2) return false;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const all = head.concat(tail);
  if (halves.length === 1 && all.length !== 8) return false;
  if (halves.length === 2 && all.length >= 8) return false;
  return all.every(g => /^[0-9a-fA-F]{1,4}$/.test(g));
}

export function isPrivateIPv4(ip: string): boolean {
  const p = ip.split('.').map(Number);
  return p[0] === 10 ||
    (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168) ||
    p[0] === 127 ||
    (p[0] === 169 && p[1] === 254);
}

function ipToLong(ip: string): number {
  return ip.split('.').reduce((acc, p) => (acc << 8) + Number(p), 0) >>> 0;
}

function longToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

export interface CidrInfo {
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  hostCount: string;
  netmask: string;
  wildcard: string;
  isPrivate: boolean;
}

export function calcCidr(cidr: string): CidrInfo | null {
  const m = cidr.trim().match(/^([\d.]+)\/(\d{1,2})$/);
  if (!m) return null;
  const [, ip, prefixStr] = m;
  const prefix = parseInt(prefixStr, 10);
  if (!isValidIPv4(ip) || prefix > 32) return null;

  const ipLong = ipToLong(ip);
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const network = (ipLong & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const hostCount = prefix >= 31 ? (prefix === 31 ? 2 : 1) : Math.pow(2, 32 - prefix) - 2;

  return {
    network: longToIp(network),
    broadcast: longToIp(broadcast),
    firstHost: longToIp(network + (prefix >= 31 ? 0 : 1)),
    lastHost: longToIp(broadcast - (prefix >= 31 ? 0 : 1)),
    hostCount: hostCount.toLocaleString(),
    netmask: longToIp(mask),
    wildcard: longToIp(~mask >>> 0),
    isPrivate: isPrivateIPv4(ip),
  };
}

export function getIpInfo(ip: string): { version: string; type: string } | null {
  const s = ip.trim();
  if (isValidIPv4(s)) {
    return { version: 'IPv4', type: isPrivateIPv4(s) ? '私有/保留地址' : '公网地址' };
  }
  if (isValidIPv6(s)) {
    const lower = s.toLowerCase();
    const type = lower === '::1' || lower.startsWith('fe80') || lower.startsWith('fc') || lower.startsWith('fd')
      ? '本地/私有地址' : '公网地址';
    return { version: 'IPv6', type };
  }
  return null;
}
