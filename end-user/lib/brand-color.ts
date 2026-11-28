const MIN_CONTRAST = 3;
const LIGHT_BG = "#ffffff";
const DARK_BG = "#14161c";

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb: number[]) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

function readable(hex: string, bg: string, toward: string) {
  const from = channels(hex);
  const to = channels(toward);
  for (let step = 0; step <= 20; step++) {
    const t = step / 20;
    const mixed = toHex(from.map((c, i) => c + (to[i] - c) * t));
    if (contrast(mixed, bg) >= MIN_CONTRAST) return mixed;
  }
  return toward;
}

export const brandColors = (hex: string) => ({
  light: readable(hex, LIGHT_BG, "#000000"),
  dark: readable(hex, DARK_BG, "#ffffff"),
});
