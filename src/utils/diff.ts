// 文本差异对比（基于行的 LCS Diff）

export type DiffLineType = 'same' | 'add' | 'del';

export interface DiffLine {
  type: DiffLineType;
  left?: string;
  right?: string;
  leftNo?: number;
  rightNo?: number;
}

export interface DiffResult {
  lines: DiffLine[];
  added: number;
  removed: number;
  same: number;
}

const MAX_LINES = 3000;

export function diffLines(left: string, right: string): DiffResult | null {
  const a = left.split('\n');
  const b = right.split('\n');
  if (a.length > MAX_LINES || b.length > MAX_LINES) return null;

  // LCS 动态规划
  const m = a.length, n = b.length;
  const dp: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const lines: DiffLine[] = [];
  let added = 0, removed = 0, same = 0;
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      lines.push({ type: 'same', left: a[i], right: b[j], leftNo: i + 1, rightNo: j + 1 });
      same++; i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: 'del', left: a[i], leftNo: i + 1 });
      removed++; i++;
    } else {
      lines.push({ type: 'add', right: b[j], rightNo: j + 1 });
      added++; j++;
    }
  }
  while (i < m) { lines.push({ type: 'del', left: a[i], leftNo: i + 1 }); removed++; i++; }
  while (j < n) { lines.push({ type: 'add', right: b[j], rightNo: j + 1 }); added++; j++; }

  return { lines, added, removed, same };
}
