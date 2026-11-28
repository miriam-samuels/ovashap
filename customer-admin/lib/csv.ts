import { downloadText } from "@/lib/download";

export function downloadCsv(fileName: string, rows: readonly Record<string, string | number>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (value: string | number) => {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const lines = [headers.join(","), ...rows.map((row) => headers.map((key) => escape(row[key] ?? "")).join(","))];
  downloadText(fileName, lines.join("\n"));
}
