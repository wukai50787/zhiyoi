// JWT 解析（纯本地，不上传）

export interface JwtParseResult {
  valid: boolean;
  error?: string;
  header?: Record<string, unknown>;
  payload?: Record<string, unknown>;
  signature?: string;
  claims?: { key: string; label: string; value: string }[];
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4 !== 0) base64 += '=';
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  return new TextDecoder('utf-8').decode(bytes);
}

const CLAIM_LABELS: Record<string, string> = {
  iss: '签发者 (Issuer)',
  sub: '主题 (Subject)',
  aud: '受众 (Audience)',
  exp: '过期时间 (Expires)',
  nbf: '生效时间 (Not Before)',
  iat: '签发时间 (Issued At)',
  jti: 'JWT ID',
};

function formatClaimValue(key: string, value: unknown): string {
  if ((key === 'exp' || key === 'nbf' || key === 'iat') && typeof value === 'number') {
    const d = new Date(value * 1000);
    return `${d.toLocaleString('zh-CN')}（${value}）`;
  }
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

export function parseJwt(token: string): JwtParseResult {
  const trimmed = token.trim();
  if (!trimmed) return { valid: false, error: '请输入 JWT' };

  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    return { valid: false, error: 'JWT 应由 3 段组成（Header.Payload.Signature）' };
  }

  try {
    const header = JSON.parse(base64UrlDecode(parts[0]));
    const payload = JSON.parse(base64UrlDecode(parts[1]));

    const claims = Object.entries(payload).map(([key, value]) => ({
      key,
      label: CLAIM_LABELS[key] || key,
      value: formatClaimValue(key, value),
    }));

    return { valid: true, header, payload, signature: parts[2], claims };
  } catch {
    return { valid: false, error: '解析失败，请检查 JWT 格式是否正确（Base64Url 编码的 JSON）' };
  }
}
