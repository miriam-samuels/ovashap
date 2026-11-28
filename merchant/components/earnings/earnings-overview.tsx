"use client";

import { CalendarBlank, DownloadSimple } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useEarningsPeriod } from "@/api/earnings/earnings";
import { EarningsCards } from "@/components/earnings/earnings-cards";
import { EarningsChart } from "@/components/earnings/earnings-chart";
import { type EarningsAction, EarningsFlow } from "@/components/earnings/earnings-flows";
import { useEarnings } from "@/components/earnings/earnings-store";
import { EarningDetail, MarginTable } from "@/components/earnings/margin-table";
import { PageHeader } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ROUTES } from "@/constants/routes";
import { EARNING_PERIODS, type EarningKey, type EarningPeriod, type EarningSale, periodLabel, type PeriodChoice } from "@/content/earnings";
import { walletAmount } from "@/content/wallets";
import { downloadCsv } from "@/lib/csv";
import { formatRange } from "@/lib/dates";

function exportCsv(sales: readonly EarningSale[], label: string) {
  downloadCsv(
    `earnings-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`,
    ["Date", "Sale ID", "Customer", "Crypto amount", "Margin"],
    sales.map((sale) => [sale.date, sale.id, sale.customer, sale.crypto, walletAmount(sale.currency, sale.margin)]),
  );
}

export function EarningsOverview({ openSaleId }: { openSaleId?: string }) {
  const router = useRouter();
  const { available, ledgers } = useEarnings();
  const [choice, setChoice] = useState<PeriodChoice>({ period: "30d" });
  const [picking, setPicking] = useState(false);
  const [openId, setOpenId] = useState(openSaleId);
  const [flow, setFlow] = useState<{ key: EarningKey; action: EarningsAction } | null>(null);

  const label = periodLabel(choice);
  const { totals, series, sales, coins } = useEarningsPeriod(choice);
  const open = useMemo(() => sales.find((sale) => sale.id === openId) ?? null, [sales, openId]);
  const empty = sales.length === 0 && ledgers.naira.length === 0 && ledgers.rand.length === 0;
  const today = new Date();

  const periods = EARNING_PERIODS.map((option) =>
    option.value === "custom" && choice.period === "custom" ? { ...option, label: formatRange(choice.range), icon: CalendarBlank } : option,
  );

  const choose = (period: EarningPeriod) => {
    if (period === "custom") setPicking(true);
    else setChoice({ period });
  };
  const openSale = (sale: EarningSale) => {
    setOpenId(sale.id);
    router.replace(ROUTES.earning(sale.id), { scroll: false });
  };
  const closeSale = () => {
    setOpenId(undefined);
    router.replace(ROUTES.earnings, { scroll: false });
  };
  const exportNow = () => exportCsv(sales, label);

  return (
    <>
      <PageHeader
        title="Earnings"
        actions={<IconButton icon={DownloadSimple} label="Export CSV" tone="raised" disabled={sales.length === 0} onClick={exportNow} className="@3xl:hidden" />}
      />
      <div className="flex items-center gap-3">
        <DateRangePicker
          open={picking}
          onOpenChange={setPicking}
          value={choice.period === "custom" ? choice.range : undefined}
          today={today}
          onApply={(next) => setChoice({ period: "custom", range: next })}
        >
          <div className="flex min-w-0">
            <SegmentedControl label="Period" track="layer" options={periods} value={picking ? "custom" : choice.period} onValueChange={choose} />
          </div>
        </DateRangePicker>
        <Button hierarchy="neutral" leadingIcon={DownloadSimple} disabled={sales.length === 0} onClick={exportNow} className="ml-auto hidden @3xl:inline-flex">
          Export CSV
        </Button>
      </div>
      <EarningsCards
        label={label}
        totals={totals}
        coins={coins}
        available={empty ? { naira: 0, rand: 0 } : available}
        empty={empty}
        onAction={(key, action) => setFlow({ key, action })}
      />
      {empty ? null : <EarningsChart series={series} />}
      <MarginTable sales={sales} empty={empty} onOpen={openSale} />
      <EarningDetail sale={open} onClose={closeSale} />
      {flow ? <EarningsFlow key={`${flow.key}-${flow.action}`} action={flow.action} earningKey={flow.key} onClose={() => setFlow(null)} /> : null}
    </>
  );
}
