import { parseCsvRows } from "./csv.js";

const MOJIBAKE_PATTERNS = [
  /Ãƒ./,
  /Ã‚./,
  /Ã¢[â‚¬â„¢Å“Å¾"â€¢]/,
  /\uFFFD/,
];

function findHeaderRow(rows, expectedHeaders) {
  return rows.find((row) => expectedHeaders.every((header) => row.includes(header))) ?? null;
}

export function validateImportedCsv(fileLabel, rawText, expectedHeaders, options = {}) {
  const { allowPreamble = false } = options;
  const sample = String(rawText || "").slice(0, 5000);

  if (!sample.trim()) {
    throw new Error(`[DATA_IMPORT_ERROR] File "${fileLabel}" đang rỗng hoặc không đọc được.`);
  }

  const mojibakeMatch = MOJIBAKE_PATTERNS.find((pattern) => pattern.test(sample));
  if (mojibakeMatch) {
    throw new Error(
      `[DATA_IMPORT_ERROR] File "${fileLabel}" có dấu hiệu sai encoding/UTF-8. Hãy export lại file UTF-8 từ nguồn rồi import lại.`,
    );
  }

  const rows = parseCsvRows(rawText);
  const headerRow = findHeaderRow(rows, expectedHeaders);

  if (!headerRow) {
    throw new Error(
      `[DATA_IMPORT_ERROR] File "${fileLabel}" không có đủ header bắt buộc: ${expectedHeaders.join(", ")}.`,
    );
  }

  if (!allowPreamble && rows[0] !== headerRow) {
    throw new Error(
      `[DATA_IMPORT_ERROR] File "${fileLabel}" có dòng mở đầu thừa trước header. Hãy đưa header thật lên dòng đầu tiên.`,
    );
  }

  return headerRow;
}
