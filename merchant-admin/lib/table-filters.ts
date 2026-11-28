import type { TableFilter } from "@/components/ui/filtered-table";
import { DETAIL_DATE_RANGE } from "@/content/merchant-detail";
import type { FilterOption } from "@/types/filters";

export const COIN_OPTIONS: readonly FilterOption[] = [
  { value: "all", label: "All" },
  { value: "USDT", label: "USDT" },
  { value: "USDC", label: "USDC" },
  { value: "BTC", label: "BTC" },
  { value: "ETH", label: "ETH" },
];

export function dateFilter<T extends { inRange: boolean }>(range: string = DETAIL_DATE_RANGE): TableFilter<T> {
  return {
    key: "date",
    label: "Date",
    options: [
      { value: "any", label: "Any date" },
      { value: "range", label: range },
    ],
    initial: "range",
    clearable: true,
    match: (row) => row.inRange,
  };
}
