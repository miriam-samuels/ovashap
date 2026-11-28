const longDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatDateTime = (date: string, time: string) => `${longDay.format(new Date(date))}, ${time}`;

export function clockTime(now = new Date()) {
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export const shortHash = (hash: string) => `${hash.slice(0, hash.startsWith("0x") ? 6 : 4)}…${hash.slice(-4)}`;
