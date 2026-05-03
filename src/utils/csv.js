export function parseCsvRows(text) {
  const normalizedText = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];
  let current = "";
  let row = [];
  let inQuotes = false;

  for (let i = 0; i < normalizedText.length; i += 1) {
    const char = normalizedText[i];
    const next = normalizedText[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(current);
      current = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        i += 1;
      }

      if (current.length > 0 || row.length > 0) {
        row.push(current);
        rows.push(row);
        row = [];
        current = "";
      }
      continue;
    }

    current += char;
  }

  if (current.length > 0 || row.length > 0) {
    row.push(current);
    rows.push(row);
  }

  return rows;
}

export function parseCsv(text, options = {}) {
  const { headerRowIndex, headerRowPredicate } = options;
  const rows = parseCsvRows(text);

  if (rows.length === 0) {
    return [];
  }

  let resolvedHeaderRowIndex = 0;

  if (typeof headerRowIndex === "number") {
    resolvedHeaderRowIndex = Math.max(0, Math.min(headerRowIndex, rows.length - 1));
  } else if (typeof headerRowPredicate === "function") {
    const foundIndex = rows.findIndex((candidate, index) => headerRowPredicate(candidate, index));
    resolvedHeaderRowIndex = foundIndex >= 0 ? foundIndex : 0;
  }

  const headers = rows[resolvedHeaderRowIndex];
  const body = rows.slice(resolvedHeaderRowIndex + 1);

  return body
    .filter((values) => values.some((value) => value !== ""))
    .map((values) =>
      headers.reduce((record, header, index) => {
        record[header] = values[index] ?? "";
        return record;
      }, {}),
    );
}

export function parseNumber(value) {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;

  const normalized = String(value).trim().replace(/,/g, "");

  if (!normalized) return 0;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}
