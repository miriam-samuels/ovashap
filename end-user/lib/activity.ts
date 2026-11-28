import { type Activity, NETWORKS } from "@/content/wallet";
import { formatCoin, formatFiat } from "@/lib/money";

const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const DAY_MS = 86_400_000;

const today = () => new Date().toISOString().slice(0, 10);

export function dayLabel(date: string) {
  const days = Math.round((Date.parse(today()) - Date.parse(date)) / DAY_MS);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return dayMonth.format(new Date(date));
}

export function activityDay(date: string, time: string) {
  const day = dayLabel(date);
  return day === "Today" ? `${day}, ${time}` : day;
}

export const shortAddress = (address: string) =>
  address.length > 14 ? `${address.slice(0, 6)}…${address.slice(address.startsWith("0x") ? -4 : -6)}` : address;

export function describeActivity(item: Activity) {
  const amount = formatCoin(item.coin, item.amount);
  switch (item.kind) {
    case "sale":
      return { title: `Sold ${amount}`, where: item.account, value: `+${formatFiat(item.payout.currency, item.payout.amount)}` };
    case "deposit":
      return { title: `Deposit ${amount}`, where: NETWORKS[item.network].full, value: `+${amount}` };
    case "withdrawal":
      return { title: `Sent ${amount}`, where: shortAddress(item.to), value: `−${amount}` };
  }
}
