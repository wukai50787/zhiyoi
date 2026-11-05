// CSV ↔ JSON 转换（支持引号转义）

export function parseCsv(csv: string): { headers: string[]; rows: string[][] } | null {
  const text = csv.trim();
  if (!text) return null;

  const rows: string[][] = [];
  let field = '';
  let row: string[] = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.length > 1 || row[0] !== '') rows.push(row);

  if (rows.length === 0) return null;
  return { headers: rows[0], rows: rows.slice(1) };
}

export function csvToJson(csv: string): string | null {
  const parsed = parseCsv(csv);
  if (!parsed) return null;
  const { headers, rows } = parsed;
  const objects = rows.map(row => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = row[i] ?? ''; });
    return obj;
  });
  return JSON.stringify(objects, null, 2);
}

function escapeCsvField(value: unknown): string {
  const s = value === null || value === undefined ? '' : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function jsonToCsv(json: string): string | null {
  try {
    const data = JSON.parse(json);
    const arr = Array.isArray(data) ? data : [data];
    if (arr.length === 0 || typeof arr[0] !== 'object' || arr[0] === null) return null;

    const headers = [...new Set(arr.flatMap(obj => Object.keys(obj)))];
    const lines = [headers.map(escapeCsvField).join(',')];
    for (const obj of arr) {
      lines.push(headers.map(h => escapeCsvField(obj[h])).join(','));
    }
    return lines.join('\n');
  } catch {
    return null;
  }
}
