function channel(value: number) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrastWithWhite(hex: string): number {
  return 1.05 / (luminance(hex) + 0.05);
}

export function whiteTextRating(hex: string): string {
  const ratio = contrastWithWhite(hex);
  if (ratio >= 4.5) return "passes AA";
  if (ratio >= 3) return "AA for large text only";
  return "fails AA with white text";
}
