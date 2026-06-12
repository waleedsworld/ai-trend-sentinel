// Lightweight, dependency-free CSV export. Turns an array of row objects into a
// spreadsheet-friendly file and triggers a browser download. Used by tables
// across the app (assets, trades) so traders can pull their data into Excel /
// Sheets without a backend round-trip.

export interface CsvColumn<T> {
  /** Header text written to the first row. */
  header: string;
  /** Extracts the raw cell value for a given row. */
  accessor: (row: T) => string | number | boolean | null | undefined;
}

// Escapes a single value per RFC 4180: wrap in quotes when it contains a comma,
// quote or newline, and double up any embedded quotes.
function escapeCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const header = columns.map((c) => escapeCell(c.header)).join(",");
  const body = rows
    .map((row) => columns.map((c) => escapeCell(c.accessor(row))).join(","))
    .join("\n");
  return body ? `${header}\n${body}` : header;
}

export function downloadCsv<T>(
  filename: string,
  rows: T[],
  columns: CsvColumn<T>[],
): void {
  const csv = toCsv(rows, columns);
  // Prepend a UTF-8 BOM so Excel opens accented symbols correctly.
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
