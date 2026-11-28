const cell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

export function downloadCsv(filename: string, header: readonly string[], rows: readonly (readonly (string | number)[])[]) {
  const text = [header, ...rows].map((line) => line.map(cell).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function downloadText(filename: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
